"use client";

import { useConversations } from "@/hooks/useDM";
import { ConversationList } from "@/components/dm/ConversationList";

export default function DMPage() {
  const { conversations, loading } = useConversations();

  return (
    <div>
      <div className="border-b border-gray-200 px-6 py-4">
        <h1 className="text-lg font-bold">ダイレクトメッセージ</h1>
      </div>
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-400">読み込み中...</p>
        </div>
      ) : (
        <ConversationList conversations={conversations} />
      )}
    </div>
  );
}
