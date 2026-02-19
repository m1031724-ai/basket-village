"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Post } from "@/lib/types";

export function useTimeline() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchTimeline = useCallback(async () => {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    // フォロー中 + 自分の投稿を取得
    const { data: follows } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", user.id);

    const followingIds = follows?.map((f) => f.following_id) || [];
    const authorIds = [user.id, ...followingIds];

    const { data } = await supabase
      .from("posts")
      .select("*, author:profiles(*)")
      .in("author_id", authorIds)
      .order("created_at", { ascending: false })
      .limit(50);

    setPosts(data || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchTimeline();
  }, [fetchTimeline]);

  return { posts, loading, refetch: fetchTimeline };
}

export function usePost(postId: string) {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("posts")
        .select("*, author:profiles(*)")
        .eq("id", postId)
        .single();
      setPost(data);
      setLoading(false);
    };
    fetch();
  }, [postId, supabase]);

  return { post, loading };
}

export function useLike(postId: string, userId: string | undefined) {
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const supabase = createClient();

  useEffect(() => {
    const fetch = async () => {
      const { count } = await supabase
        .from("likes")
        .select("*", { count: "exact", head: true })
        .eq("post_id", postId);

      setLikesCount(count || 0);

      if (userId) {
        const { data } = await supabase
          .from("likes")
          .select("*")
          .eq("post_id", postId)
          .eq("user_id", userId)
          .single();
        setIsLiked(!!data);
      }
    };
    fetch();
  }, [postId, userId, supabase]);

  const toggleLike = async () => {
    if (!userId) return;
    if (isLiked) {
      await supabase
        .from("likes")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", userId);
      setIsLiked(false);
      setLikesCount((c) => c - 1);
    } else {
      await supabase
        .from("likes")
        .insert({ post_id: postId, user_id: userId });
      setIsLiked(true);
      setLikesCount((c) => c + 1);
    }
  };

  return { isLiked, likesCount, toggleLike };
}
