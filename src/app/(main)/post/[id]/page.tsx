"use client";

import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { usePost } from "@/hooks/usePosts";
import { PostCard } from "@/components/post/PostCard";
import { Button } from "@/components/ui/Button";
export default function PostDetailPage() {
  const params = useParams();
  const { user } = useAuth();
  const { post, loading } = usePost(params.id as string);

  const handlePurchase = async () => {
    if (!post || !user) return;

    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: post.id }),
    });

    const { url } = await res.json();
    if (url) {
      window.location.href = url;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">読み込み中...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">投稿が見つかりません</p>
      </div>
    );
  }

  const isPaidLocked =
    post.is_paid && post.author_id !== user?.id && !post.is_purchased;

  return (
    <div>
      <div className="border-b border-gray-200 px-6 py-4">
        <h1 className="text-lg font-bold">投稿</h1>
      </div>
      <PostCard post={post} currentUserId={user?.id} />
      {isPaidLocked && (
        <div className="px-6 py-4 border-t border-gray-200">
          <Button onClick={handlePurchase} className="w-full">
            ¥{post.price?.toLocaleString()} で購入する
          </Button>
        </div>
      )}
    </div>
  );
}
