"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Conversation, Message } from "@/lib/types";
import { useAuth } from "./useAuth";

export function useConversations() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchConversations = useCallback(async () => {
    if (!user?.id) return;

    // 自分が参加しているDM一覧を取得
    const { data: participations } = await supabase
      .from("conversation_participants")
      .select("conversation_id")
      .eq("user_id", user.id);

    if (!participations || participations.length === 0) {
      setConversations([]);
      setLoading(false);
      return;
    }

    const conversationIds = participations.map((p) => p.conversation_id);

    // 各DMの情報を取得
    const { data: convos } = await supabase
      .from("conversations")
      .select("*")
      .in("id", conversationIds)
      .order("created_at", { ascending: false });

    // 参加者と最新メッセージを取得
    const enriched = await Promise.all(
      (convos || []).map(async (convo) => {
        const { data: participants } = await supabase
          .from("conversation_participants")
          .select("user_id, profiles:profiles(*)")
          .eq("conversation_id", convo.id)
          .neq("user_id", user.id);

        const { data: lastMessage } = await supabase
          .from("messages")
          .select("*, sender:profiles(*)")
          .eq("conversation_id", convo.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        return {
          ...convo,
          participants: participants?.map(
            (p) => p.profiles as unknown
          ) as Conversation["participants"],
          last_message: lastMessage || undefined,
        };
      })
    );

    setConversations(enriched);
    setLoading(false);
  }, [user?.id, supabase]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  return { conversations, loading, refetch: fetchConversations };
}

export function useMessages(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchMessages = useCallback(async () => {
    const { data } = await supabase
      .from("messages")
      .select("*, sender:profiles(*)")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    setMessages(data || []);
    setLoading(false);
  }, [conversationId, supabase]);

  useEffect(() => {
    fetchMessages();

    // Realtime で新着メッセージを受信
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload) => {
          // senderのプロフィールを取得
          const { data: sender } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", payload.new.sender_id)
            .single();

          const newMessage = { ...payload.new, sender } as Message;
          setMessages((prev) => [...prev, newMessage]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, supabase, fetchMessages]);

  const sendMessage = async (content: string, senderId: string) => {
    const { error } = await supabase.from("messages").insert({
      conversation_id: conversationId,
      sender_id: senderId,
      content,
    });
    return { error };
  };

  return { messages, loading, sendMessage };
}

export function useCreateConversation() {
  const { user } = useAuth();
  const supabase = createClient();

  const createOrGetConversation = async (
    targetUserId: string
  ): Promise<string | null> => {
    if (!user?.id) return null;

    // 既存のDMを探す
    const { data: myConvos } = await supabase
      .from("conversation_participants")
      .select("conversation_id")
      .eq("user_id", user.id);

    if (myConvos) {
      for (const mc of myConvos) {
        const { data: otherParticipant } = await supabase
          .from("conversation_participants")
          .select("user_id")
          .eq("conversation_id", mc.conversation_id)
          .eq("user_id", targetUserId)
          .single();

        if (otherParticipant) {
          return mc.conversation_id;
        }
      }
    }

    // 新規DM作成
    const { data: convo } = await supabase
      .from("conversations")
      .insert({})
      .select()
      .single();

    if (!convo) return null;

    await supabase.from("conversation_participants").insert([
      { conversation_id: convo.id, user_id: user.id },
      { conversation_id: convo.id, user_id: targetUserId },
    ]);

    return convo.id;
  };

  return { createOrGetConversation };
}
