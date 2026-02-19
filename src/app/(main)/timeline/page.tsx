"use client";

import { useAuth } from "@/hooks/useAuth";
import { useTimeline } from "@/hooks/usePosts";
import { PostCard } from "@/components/post/PostCard";

export default function TimelinePage() {
  const { user } = useAuth();
  const { posts, loading } = useTimeline();

  return (
    <div>
      <div className="border-b border-gray-200 px-6 py-4">
        <h1 className="text-lg font-bold">タイムライン</h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-400">読み込み中...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center px-6">
          <p className="text-gray-500 mb-2">まだ投稿がありません</p>
          <p className="text-sm text-gray-400">
            誰かをフォローするか、最初の投稿を作成してみましょう！
          </p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard key={post.id} post={post} currentUserId={user?.id} />
        ))
      )}
    </div>
  );
}
