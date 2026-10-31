// Reconstructed from the production build (module 442880).
import { TopBar } from "@/components/layout/TopBar";
import { MessageCenter } from "@/components/messages/MessageCenter";

export const metadata = { title: "Messages" };
export default function MessagesPage() {
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Messages" />
      <MessageCenter />
    </div>
  );
}
