"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import type { Conversation } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";

interface ConversationListProps {
  conversations: Conversation[];
}

export function ConversationList({ conversations }: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center px-6">
        <p className="text-gray-500 mb-2">メッセージはまだありません</p>
        <p className="text-sm text-gray-400">
          プロフィールページからDMを送ってみましょう
        </p>
      </div>
    );
  }

  return (
    <div>
      {conversations.map((convo) => {
        const otherUser = convo.participants?.[0];
        return (
          <Link
            key={convo.id}
            href={`/dm/${convo.id}`}
            className="flex items-center gap-3 px-6 py-3 hover:bg-gray-50 border-b border-gray-100"
          >
            <Avatar
              src={otherUser?.avatar_url ?? null}
              alt={otherUser?.display_name || ""}
              size="md"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="font-medium text-sm truncate">
                  {otherUser?.display_name}
                </p>
                {convo.last_message && (
                  <span className="text-xs text-gray-400">
                    {formatDistanceToNow(
                      new Date(convo.last_message.created_at),
                      { addSuffix: true, locale: ja }
                    )}
                  </span>
                )}
              </div>
              {convo.last_message && (
                <p className="text-xs text-gray-400 truncate">
                  {convo.last_message.content}
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
