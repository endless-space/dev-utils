import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { tools } from "@/tools/registry";

function Loading() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-text-secondary">
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CommandPalette />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/json-formatter" replace />} />
          {tools.map((tool) => (
            <Route
              key={tool.id}
              path={tool.path}
              element={
                <Suspense fallback={<Loading />}>
                  <tool.component />
                </Suspense>
              }
            />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
