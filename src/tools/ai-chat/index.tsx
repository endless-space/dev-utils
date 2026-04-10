import { SessionSidebar } from "./components/SessionSidebar";
import { ChatArea } from "./components/ChatArea";

export default function AiChatTool() {
  return (
    <div className="flex h-full p-2">
      <div className="flex flex-1 overflow-hidden rounded-md border border-border-alt bg-surface">
        <SessionSidebar />
        <ChatArea />
      </div>
    </div>
  );
}
