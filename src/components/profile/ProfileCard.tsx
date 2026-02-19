"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import type { Profile } from "@/lib/types";
import { POSITIONS, SKILL_LEVELS } from "@/lib/types";
import { MapPin } from "lucide-react";

interface ProfileCardProps {
  profile: Profile;
  isOwn: boolean;
  isFollowing?: boolean;
  followersCount: number;
  followingCount: number;
  onFollow?: () => void;
  onUnfollow?: () => void;
  onEdit?: () => void;
}

export function ProfileCard({
  profile,
  isOwn,
  isFollowing,
  followersCount,
  followingCount,
  onFollow,
  onUnfollow,
  onEdit,
}: ProfileCardProps) {
  const positionLabel = POSITIONS.find(
    (p) => p.value === profile.position
  )?.label;
  const skillLabel = SKILL_LEVELS.find(
    (s) => s.value === profile.skill_level
  )?.label;

  return (
    <div className="p-6">
      <div className="flex items-start gap-4">
        <Avatar
          src={profile.avatar_url}
          alt={profile.display_name}
          size="xl"
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold">{profile.display_name}</h1>
              <p className="text-gray-500 text-sm">@{profile.username}</p>
            </div>
            {isOwn ? (
              <Button variant="outline" size="sm" onClick={onEdit}>
                編集
              </Button>
            ) : isFollowing ? (
              <Button variant="secondary" size="sm" onClick={onUnfollow}>
                フォロー中
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={onFollow}>
                フォロー
              </Button>
            )}
          </div>

          {profile.bio && (
            <p className="mt-3 text-sm text-gray-700">{profile.bio}</p>
          )}

          <div className="flex flex-wrap gap-2 mt-3">
            {positionLabel && (
              <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
                {positionLabel}
              </span>
            )}
            {skillLabel && (
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                {skillLabel}
              </span>
            )}
            {profile.play_style && (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                {profile.play_style}
              </span>
            )}
            {profile.location && (
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {profile.location}
              </span>
            )}
          </div>

          <div className="flex gap-4 mt-4 text-sm">
            <span>
              <strong>{followingCount}</strong>{" "}
              <span className="text-gray-500">フォロー中</span>
            </span>
            <span>
              <strong>{followersCount}</strong>{" "}
              <span className="text-gray-500">フォロワー</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
