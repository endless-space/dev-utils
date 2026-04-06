import { useState } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import { useAiChatStore } from "../store";

export function ApiSettings() {
  const { apiConfig, updateApiConfig, setShowSettings } = useAiChatStore();
  const [form, setForm] = useState({ ...apiConfig });
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    updateApiConfig(form);
    setShowSettings(false);
  };

  const handleCancel = () => {
    setShowSettings(false);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setShowSettings(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={handleBackdropClick}
    >
      <div
        className="w-[460px] rounded-lg border border-border bg-surface p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            API Settings
          </h2>
          <button
            onClick={handleCancel}
            className="flex h-7 w-7 items-center justify-center rounded-sm border border-border-alt bg-input-bg text-text-secondary transition-colors hover:bg-white/10 hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-5 space-y-3.5">
          {/* Base URL */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-text-secondary">
              Base URL
            </label>
            <input
              type="text"
              value={form.baseUrl}
              onChange={(e) => setForm({ ...form, baseUrl: e.target.value })}
              placeholder="https://api.openai.com/v1"
              className="w-full rounded-sm border border-border bg-input-bg px-3 py-2 font-mono text-xs text-foreground placeholder:text-text-tertiary focus:border-accent focus:outline-none"
            />
          </div>

          {/* API Key */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-text-secondary">
              API Key
            </label>
            <div className="flex items-center gap-2 rounded-sm border border-border bg-input-bg px-3 py-2">
              <input
                type={showKey ? "text" : "password"}
                value={form.apiKey}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                placeholder="sk-..."
                className="flex-1 bg-transparent font-mono text-xs text-foreground placeholder:text-text-tertiary focus:outline-none"
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="text-text-tertiary hover:text-text-secondary"
              >
                {showKey ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Model */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-text-secondary">
              Model
            </label>
            <input
              type="text"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              placeholder="gpt-4o-mini"
              className="w-full rounded-sm border border-border bg-input-bg px-3 py-2 font-mono text-xs text-foreground placeholder:text-text-tertiary focus:border-accent focus:outline-none"
            />
          </div>

          {/* Temperature + Max Tokens */}
          <div className="flex gap-3">
            <div className="flex-1 space-y-1">
              <label className="text-xs font-medium text-text-secondary">
                Temperature
              </label>
              <div className="flex items-center gap-2">
                <span className="w-10 font-mono text-xs text-accent">
                  {form.temperature.toFixed(1)}
                </span>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={form.temperature}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      temperature: parseFloat(e.target.value),
                    })
                  }
                  className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-input-bg accent-accent"
                />
              </div>
            </div>
            <div className="w-28 space-y-1">
              <label className="text-xs font-medium text-text-secondary">
                Max Tokens
              </label>
              <input
                type="number"
                value={form.maxTokens}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maxTokens: parseInt(e.target.value) || 2048,
                  })
                }
                className="w-full rounded-sm border border-border bg-input-bg px-3 py-2 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {/* System Prompt */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-text-secondary">
              System Prompt
            </label>
            <textarea
              value={form.systemPrompt}
              onChange={(e) =>
                setForm({ ...form, systemPrompt: e.target.value })
              }
              placeholder="You are a helpful coding assistant."
              rows={3}
              className="w-full resize-none rounded-sm border border-border bg-input-bg px-3 py-2 text-xs text-foreground placeholder:text-text-tertiary focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={handleCancel}
            className="rounded-sm border border-border px-4 py-2 text-xs text-foreground transition-colors hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="rounded-sm bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent/90"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
