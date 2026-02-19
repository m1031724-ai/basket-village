"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useFollow } from "@/hooks/useFollow";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { PostCard } from "@/components/post/PostCard";
import type { Post } from "@/lib/types";

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const supabase = createClient();

  // "me" の場合は自分のプロフィール
  const profileId = params.id === "me" ? user?.id : (params.id as string);
  const { profile, loading: profileLoading } = useProfile(profileId);
  const { isFollowing, followersCount, followingCount, toggleFollow } =
    useFollow(profileId);

  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    if (!profileId) return;
    const fetchPosts = async () => {
      const { data } = await supabase
        .from("posts")
        .select("*, author:profiles(*)")
        .eq("author_id", profileId)
        .order("created_at", { ascending: false });
      setPosts(data || []);
    };
    fetchPosts();
  }, [profileId, supabase]);

  if (profileLoading || !profile) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">読み込み中...</p>
      </div>
    );
  }

  const isOwn = user?.id === profile.id;

  return (
    <div>
      <ProfileCard
        profile={profile}
        isOwn={isOwn}
        isFollowing={isFollowing}
        followersCount={followersCount}
        followingCount={followingCount}
        onFollow={toggleFollow}
        onUnfollow={toggleFollow}
        onEdit={() => router.push("/profile/edit")}
      />
      <div className="border-t border-gray-200">
        <h2 className="px-6 py-3 text-sm font-medium text-gray-500">投稿</h2>
        {posts.length === 0 ? (
          <p className="px-6 py-8 text-center text-gray-400 text-sm">
            まだ投稿がありません
          </p>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} currentUserId={user?.id} />
          ))
        )}
      </div>
    </div>
  );
}
