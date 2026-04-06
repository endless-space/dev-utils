#!/bin/bash
set -euo pipefail
IFS=$'\n\t'

# ============================================================
# Devcontainer Firewall — egress whitelist
#
# Strategy:
#   1. Fetch Cloudflare official IPv4 CIDR ranges (covers npm,
#      Anthropic API, statsig, sentry, etc.)
#   2. Individually resolve non-Cloudflare domains (Azure, etc.)
#   3. Background daemon refreshes DNS every 5 min
#   4. Default policy DROP; only whitelisted egress allowed
# ============================================================

# ---------- helpers ----------

log() { echo "[firewall] $*"; }

# ---------- 1. preserve Docker DNS NAT before flush ----------

DOCKER_DNS_RULES=$(iptables-save -t nat | grep "127\.0\.0\.11" || true)

iptables -F
iptables -X
iptables -t nat -F
iptables -t nat -X
iptables -t mangle -F
iptables -t mangle -X
ipset destroy allowed-domains 2>/dev/null || true
ipset destroy cdn-ranges      2>/dev/null || true

if [ -n "$DOCKER_DNS_RULES" ]; then
    log "Restoring Docker DNS NAT rules..."
    iptables -t nat -N DOCKER_OUTPUT     2>/dev/null || true
    iptables -t nat -N DOCKER_POSTROUTING 2>/dev/null || true
    echo "$DOCKER_DNS_RULES" | xargs -L 1 iptables -t nat
else
    log "No Docker DNS rules to restore"
fi

# ---------- 2. base rules (DNS / SSH / loopback) ----------

iptables -A OUTPUT -p udp  --dport 53 -j ACCEPT
iptables -A INPUT  -p udp  --sport 53 -j ACCEPT
iptables -A OUTPUT -p tcp  --dport 53 -j ACCEPT
iptables -A INPUT  -p tcp  --sport 53 -j ACCEPT
iptables -A OUTPUT -p tcp  --dport 22 -j ACCEPT
iptables -A INPUT  -p tcp  --sport 22 -m state --state ESTABLISHED -j ACCEPT
iptables -A INPUT  -i lo -j ACCEPT
iptables -A OUTPUT -o lo -j ACCEPT

# ---------- 3. create ipsets ----------

ipset create allowed-domains hash:net   # individually resolved IPs
ipset create cdn-ranges      hash:net   # Cloudflare CIDR blocks

# ---------- 4. fetch Cloudflare official IPv4 ranges ----------

log "Fetching Cloudflare IPv4 ranges..."
cf_ranges=$(curl -sf --connect-timeout 10 https://www.cloudflare.com/ips-v4/ 2>/dev/null || true)
if [ -n "$cf_ranges" ]; then
    while read -r cidr; do
        if [[ "$cidr" =~ ^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}/[0-9]{1,2}$ ]]; then
            ipset add cdn-ranges "$cidr"
        fi
    done < <(echo "$cf_ranges")
    log "Cloudflare ranges loaded ($(ipset list cdn-ranges | tail -n +3 | wc -l | tr -d ' ') CIDRs)"
else
    log "WARNING: Failed to fetch Cloudflare IP ranges — falling back to per-domain resolution"
fi

# ---------- 5. resolve non-Cloudflare domains ----------

# Domains that are NOT behind Cloudflare (Azure, local services, etc.)
# registry.npmjs.org is covered by Cloudflare ranges above but kept as redundancy
DOMAINS=(
    "registry.npmjs.org"
    "api.anthropic.com"
    "sentry.io"
    "statsig.anthropic.com"
    "statsig.com"
    "open.bigmodel.cn"
    "marketplace.visualstudio.com"
    "vscode.blob.core.windows.net"
    "update.code.visualstudio.com"
)

resolve_ips() {
    local domain=$1
    # Method 1: getent — uses the same system resolver as curl (getaddrinfo)
    local ips
    ips=$(timeout 5 getent ahostsv4 "$domain" 2>/dev/null | awk '{print $1}' | sort -u || true)
    # Method 2: dig +short without explicit server (reads /etc/resolv.conf)
    if [ -z "$ips" ]; then
        ips=$(timeout 5 dig +short A "$domain" 2>/dev/null | grep -E '^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$' || true)
    fi
    echo "$ips"
}

for domain in "${DOMAINS[@]}"; do
    log "Resolving $domain..."
    ips=$(resolve_ips "$domain")
    if [ -z "$ips" ]; then
        log "WARNING: Failed to resolve $domain"
        continue
    fi
    while read -r ip; do
        if [[ "$ip" =~ ^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$ ]]; then
            ipset add allowed-domains "$ip" 2>/dev/null || true
            log "  + $ip"
        fi
    done < <(echo "$ips")
done

# ---------- 6. host network ----------

HOST_IP=$(ip route | grep default | awk '{print $3}')
if [ -z "$HOST_IP" ]; then
    log "ERROR: Failed to detect host IP"
    exit 1
fi
HOST_NETWORK=$(echo "$HOST_IP" | sed "s/\.[0-9]*$/.0\/24/")
log "Host network: $HOST_NETWORK"

iptables -A INPUT  -s "$HOST_NETWORK" -j ACCEPT
iptables -A OUTPUT -d "$HOST_NETWORK" -j ACCEPT

# ---------- 7. lock down — default DROP ----------

iptables -P INPUT    DROP
iptables -P FORWARD  DROP
iptables -P OUTPUT   DROP

# Allow established/related first
iptables -A INPUT  -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A OUTPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# Allow outbound HTTPS (443) to individually resolved IPs
iptables -A OUTPUT -p tcp --dport 443 -m set --match-set allowed-domains dst -j ACCEPT

# Allow outbound HTTPS (443) to Cloudflare CDN ranges
iptables -A OUTPUT -p tcp --dport 443 -m set --match-set cdn-ranges dst -j ACCEPT

# Reject everything else (gives immediate feedback instead of silent DROP)
iptables -A OUTPUT -j REJECT --reject-with icmp-admin-prohibited

# ---------- 8. verification ----------

log "Verifying firewall..."
# 8.8.8.8 is Google DNS — NOT behind Cloudflare, so it should be blocked
if curl --connect-timeout 5 --max-time 5 https://8.8.8.8 >/dev/null 2>&1; then
    log "ERROR: Firewall verification failed — reached https://8.8.8.8"
    exit 1
else
    log "OK: non-whitelisted IP blocked as expected"
fi

# ---------- 9. background DNS refresh daemon ----------

(
    while true; do
        sleep 300
        log "Refreshing DNS resolutions..."
        for domain in "${DOMAINS[@]}"; do
            ips=$(resolve_ips "$domain")
            while read -r ip; do
                if [[ "$ip" =~ ^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$ ]]; then
                    ipset add allowed-domains "$ip" 2>/dev/null || true
                fi
            done < <(echo "$ips")
        done
        log "DNS refresh completed"
    done
) &

log "Background DNS refresh started (every 5 min, PID $!)"
log "Firewall configuration complete"
