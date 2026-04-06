import { Construction } from "lucide-react";
import { useLocation } from "react-router";
import { getToolByPath } from "./registry";

export default function Placeholder() {
  const location = useLocation();
  const tool = getToolByPath(location.pathname);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-text-secondary">
      <Construction className="h-12 w-12" />
      <h2 className="text-lg font-semibold">{tool?.name ?? "Tool"}</h2>
      <p className="text-sm">Coming soon...</p>
    </div>
  );
}
