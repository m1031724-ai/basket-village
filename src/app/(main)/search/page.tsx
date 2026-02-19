"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { POSITIONS, SKILL_LEVELS } from "@/lib/types";
import type { Profile } from "@/lib/types";
import Link from "next/link";
import { Search } from "lucide-react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const handleSearch = async (searchQuery: string) => {
    setQuery(searchQuery);
    if (searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .or(
        `username.ilike.%${searchQuery}%,display_name.ilike.%${searchQuery}%,location.ilike.%${searchQuery}%`
      )
      .limit(20);

    setResults(data || []);
    setLoading(false);
  };

  return (
    <div>
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="ユーザー名、表示名、エリアで検索..."
            className="pl-10"
          />
        </div>
      </div>

      <div>
        {loading ? (
          <p className="p-6 text-center text-gray-400 text-sm">検索中...</p>
        ) : results.length === 0 && query.length >= 2 ? (
          <p className="p-6 text-center text-gray-400 text-sm">
            該当するユーザーが見つかりません
          </p>
        ) : (
          results.map((profile) => {
            const posLabel = POSITIONS.find(
              (p) => p.value === profile.position
            )?.label;
            const skillLabel = SKILL_LEVELS.find(
              (s) => s.value === profile.skill_level
            )?.label;

            return (
              <Link
                key={profile.id}
                href={`/profile/${profile.id}`}
                className="flex items-center gap-3 px-6 py-3 hover:bg-gray-50 border-b border-gray-100"
              >
                <Avatar
                  src={profile.avatar_url}
                  alt={profile.display_name}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {profile.display_name}
                  </p>
                  <p className="text-gray-400 text-xs">@{profile.username}</p>
                  <div className="flex gap-1 mt-1">
                    {posLabel && (
                      <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full">
                        {posLabel}
                      </span>
                    )}
                    {skillLabel && (
                      <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">
                        {skillLabel}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
