"use client";

import { useState, useRef, useEffect } from "react";
import { Avatar } from "@/components/ui/Avatar";
import type { Message } from "@/lib/types";
import { Send } from "lucide-react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

interface MessageThreadProps {
  messages: Message[];
  currentUserId: string;
  onSend: (content: string) => void;
}

export function MessageThread({
  messages,
  currentUserId,
  onSend,
}: MessageThreadProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSend(input.trim());
    setInput("");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)] md:h-[calc(100vh-7rem)]">
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => {
          const isOwn = msg.sender_id === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex gap-2 ${isOwn ? "flex-row-reverse" : ""}`}
            >
              {!isOwn && (
                <Avatar
                  src={msg.sender?.avatar_url ?? null}
                  alt={msg.sender?.display_name || ""}
                  size="sm"
                />
              )}
              <div
                className={`max-w-[70%] ${
                  isOwn ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`px-3 py-2 rounded-2xl text-sm ${
                    isOwn
                      ? "bg-orange-500 text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-900 rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>
                <p className="text-[10px] text-gray-400 mt-0.5 px-1">
                  {format(new Date(msg.created_at), "HH:mm", { locale: ja })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-gray-200 px-4 py-3 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="メッセージを入力..."
          className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="p-2 rounded-full bg-orange-500 text-white disabled:opacity-50 hover:bg-orange-600 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
