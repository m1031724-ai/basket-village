"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username,
              display_name: displayName || username,
            },
          },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
      router.push("/timeline");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-orange-500 mb-2">
          BasketVillage
        </h1>
        <p className="text-gray-500 text-sm">
          {mode === "login" ? "ログイン" : "アカウント作成"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "signup" && (
          <>
            <Input
              label="ユーザー名"
              type="text"
              placeholder="basketball_player"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <Input
              label="表示名"
              type="text"
              placeholder="バスケ太郎"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </>
        )}
        <Input
          label="メールアドレス"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="パスワード"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        {error && (
          <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">
            {error}
          </p>
        )}

        <Button type="submit" loading={loading} className="w-full">
          {mode === "login" ? "ログイン" : "アカウント作成"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        {mode === "login" ? (
          <>
            アカウントをお持ちでない方は
            <Link href="/signup" className="text-orange-500 hover:underline ml-1">
              新規登録
            </Link>
          </>
        ) : (
          <>
            既にアカウントをお持ちの方は
            <Link href="/login" className="text-orange-500 hover:underline ml-1">
              ログイン
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
