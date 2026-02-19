"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useLike } from "@/hooks/usePosts";
import type { Post } from "@/lib/types";
import { Heart, MessageCircle, Lock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";

interface PostCardProps {
  post: Post;
  currentUserId?: string;
}

export function PostCard({ post, currentUserId }: PostCardProps) {
  const { isLiked, likesCount, toggleLike } = useLike(post.id, currentUserId);
  const isPaidLocked =
    post.is_paid &&
    post.author_id !== currentUserId &&
    !post.is_purchased;

  return (
    <div className="border-b border-gray-100 px-6 py-4 hover:bg-gray-50 transition-colors">
      <div className="flex gap-3">
        <Link href={`/profile/${post.author_id}`}>
          <Avatar
            src={post.author?.avatar_url ?? null}
            alt={post.author?.display_name || ""}
            size="md"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Link
              href={`/profile/${post.author_id}`}
              className="font-bold text-sm hover:underline"
            >
              {post.author?.display_name}
            </Link>
            <span className="text-gray-400 text-xs">
              @{post.author?.username}
            </span>
            <span className="text-gray-300 text-xs">·</span>
            <span className="text-gray-400 text-xs">
              {formatDistanceToNow(new Date(post.created_at), {
                addSuffix: true,
                locale: ja,
              })}
            </span>
            {post.is_paid && (
              <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">
                ¥{post.price?.toLocaleString()}
              </span>
            )}
          </div>

          {isPaidLocked ? (
            <div className="mt-2 bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
              <Lock className="w-6 h-6 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500 mb-3">
                有料コンテンツです
              </p>
              <Link href={`/post/${post.id}`}>
                <Button size="sm">
                  ¥{post.price?.toLocaleString()} で購入
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <p className="mt-1 text-sm whitespace-pre-wrap break-words">
                {post.content}
              </p>
              {post.media_urls && post.media_urls.length > 0 && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {post.media_urls.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt=""
                      className="rounded-lg w-full object-cover max-h-64"
                    />
                  ))}
                </div>
              )}
            </>
          )}

          <div className="flex items-center gap-6 mt-3">
            <button
              onClick={toggleLike}
              className={`flex items-center gap-1 text-xs transition-colors ${
                isLiked
                  ? "text-red-500"
                  : "text-gray-400 hover:text-red-500"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`}
              />
              {likesCount > 0 && likesCount}
            </button>
            <Link
              href={`/post/${post.id}`}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-500 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
