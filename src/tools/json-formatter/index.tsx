import { Toolbar } from "./components/Toolbar";
import { EditorArea } from "./components/EditorArea";
import { JmesPathSection } from "./components/JmesPathSection";

export default function JsonFormatter() {
  return (
    <div className="flex h-full flex-col gap-3 p-2">
      <Toolbar />
      <EditorArea />
      <JmesPathSection />
    </div>
  );
}
