"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./useAuth";

export function useFollow(targetUserId: string | undefined) {
  const { user } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const supabase = createClient();

  const fetchFollowData = useCallback(async () => {
    if (!targetUserId) return;

    // フォロワー数
    const { count: followers } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("following_id", targetUserId);

    // フォロー中数
    const { count: following } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("follower_id", targetUserId);

    setFollowersCount(followers || 0);
    setFollowingCount(following || 0);

    // 自分がフォローしているか
    if (user?.id && user.id !== targetUserId) {
      const { data } = await supabase
        .from("follows")
        .select("*")
        .eq("follower_id", user.id)
        .eq("following_id", targetUserId)
        .single();
      setIsFollowing(!!data);
    }
  }, [targetUserId, user?.id, supabase]);

  useEffect(() => {
    fetchFollowData();
  }, [fetchFollowData]);

  const toggleFollow = async () => {
    if (!user?.id || !targetUserId) return;

    if (isFollowing) {
      await supabase
        .from("follows")
        .delete()
        .eq("follower_id", user.id)
        .eq("following_id", targetUserId);
      setIsFollowing(false);
      setFollowersCount((c) => c - 1);
    } else {
      await supabase
        .from("follows")
        .insert({ follower_id: user.id, following_id: targetUserId });
      setIsFollowing(true);
      setFollowersCount((c) => c + 1);
    }
  };

  return { isFollowing, followersCount, followingCount, toggleFollow };
}
