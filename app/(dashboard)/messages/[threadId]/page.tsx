// Reconstructed from the production build (module 836528).
import { TopBar } from "@/components/layout/TopBar";
import { ThreadView } from "@/components/messages/ThreadView";

export const metadata = { title: "Conversation" };
async function MessagesPage({ params }) {
  const { threadId } = await params;
  return (
    <div className="flex flex-col h-full">
      <TopBar title="Conversation" />
      <ThreadView threadId={threadId} />
    </div>
  );
}
export default MessagesPage;
