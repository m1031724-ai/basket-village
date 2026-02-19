"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import type { Profile, Position, SkillLevel } from "@/lib/types";
import { POSITIONS, SKILL_LEVELS } from "@/lib/types";

interface ProfileFormProps {
  profile: Profile;
  onSave: (updates: Partial<Profile>) => Promise<{ error: unknown }>;
  onCancel: () => void;
}

export function ProfileForm({ profile, onSave, onCancel }: ProfileFormProps) {
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [bio, setBio] = useState(profile.bio || "");
  const [position, setPosition] = useState<Position | "">(
    profile.position || ""
  );
  const [playStyle, setPlayStyle] = useState(profile.play_style || "");
  const [skillLevel, setSkillLevel] = useState<SkillLevel | "">(
    profile.skill_level || ""
  );
  const [location, setLocation] = useState(profile.location || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await onSave({
      display_name: displayName,
      bio: bio || null,
      position: (position as Position) || null,
      play_style: playStyle || null,
      skill_level: (skillLevel as SkillLevel) || null,
      location: location || null,
    });

    if (result.error) {
      setError("保存に失敗しました");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6">
      <Input
        label="表示名"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        required
      />

      <Textarea
        label="自己紹介"
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        rows={3}
        placeholder="バスケ歴、好きなチーム、目標など..."
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          ポジション
        </label>
        <select
          value={position}
          onChange={(e) => setPosition(e.target.value as Position)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
        >
          <option value="">選択してください</option>
          {POSITIONS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label} ({p.value})
            </option>
          ))}
        </select>
      </div>

      <Input
        label="プレースタイル"
        value={playStyle}
        onChange={(e) => setPlayStyle(e.target.value)}
        placeholder="例: 3Pシューター、ドライブ主体..."
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          スキルレベル
        </label>
        <select
          value={skillLevel}
          onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
        >
          <option value="">選択してください</option>
          {SKILL_LEVELS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <Input
        label="活動エリア"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="例: 東京都渋谷区"
      />

      {error && (
        <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" loading={loading}>
          保存
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          キャンセル
        </Button>
      </div>
    </form>
  );
}
