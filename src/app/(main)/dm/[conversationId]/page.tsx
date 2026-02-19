"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMessages } from "@/hooks/useDM";
import { MessageThread } from "@/components/dm/MessageThread";
import { Avatar } from "@/components/ui/Avatar";
import type { Profile } from "@/lib/types";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function ConversationPage() {
  const params = useParams();
  const conversationId = params.conversationId as string;
  const { user } = useAuth();
  const { messages, loading, sendMessage } = useMessages(conversationId);
  const [otherUser, setOtherUser] = useState<Profile | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchOtherUser = async () => {
      if (!user?.id) return;
      const { data } = await supabase
        .from("conversation_participants")
        .select("user_id, profiles:profiles(*)")
        .eq("conversation_id", conversationId)
        .neq("user_id", user.id)
        .single();

      if (data?.profiles) {
        setOtherUser(data.profiles as unknown as Profile);
      }
    };
    fetchOtherUser();
  }, [conversationId, user?.id, supabase]);

  const handleSend = (content: string) => {
    if (!user?.id) return;
    sendMessage(content, user.id);
  };

  return (
    <div>
      <div className="border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <Link href="/dm" className="p-1 hover:bg-gray-100 rounded-full md:hidden">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        {otherUser && (
          <>
            <Avatar
              src={otherUser.avatar_url}
              alt={otherUser.display_name}
              size="sm"
            />
            <span className="font-medium text-sm">
              {otherUser.display_name}
            </span>
          </>
        )}
      </div>
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-400">読み込み中...</p>
        </div>
      ) : user ? (
        <MessageThread
          messages={messages}
          currentUserId={user.id}
          onSend={handleSend}
        />
      ) : null}
    </div>
  );
}
