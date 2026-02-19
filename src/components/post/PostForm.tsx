"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Input } from "@/components/ui/Input";

export function PostForm() {
  const router = useRouter();
  const supabase = createClient();
  const [content, setContent] = useState("");
  const [isPaid, setIsPaid] = useState(false);
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("posts").insert({
      author_id: user.id,
      content: content.trim(),
      is_paid: isPaid,
      price: isPaid ? parseInt(price) || 0 : 0,
    });

    if (error) {
      setError("投稿に失敗しました");
      setLoading(false);
      return;
    }

    router.push("/timeline");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="今何してる？バスケの話をシェアしよう..."
        rows={5}
        required
      />

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isPaid}
            onChange={(e) => setIsPaid(e.target.checked)}
            className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
          />
          有料コンテンツにする
        </label>
      </div>

      {isPaid && (
        <Input
          label="価格（円）"
          type="number"
          min="100"
          step="100"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="500"
          required
        />
      )}

      {error && (
        <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" loading={loading} disabled={!content.trim()}>
          投稿する
        </Button>
      </div>
    </form>
  );
}
