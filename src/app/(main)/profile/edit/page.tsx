"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { ProfileForm } from "@/components/profile/ProfileForm";

export default function ProfileEditPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { profile, loading, updateProfile } = useProfile(user?.id);

  if (loading || !profile) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">読み込み中...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-gray-200 px-6 py-4">
        <h1 className="text-lg font-bold">プロフィール編集</h1>
      </div>
      <ProfileForm
        profile={profile}
        onSave={async (updates) => {
          const result = await updateProfile(updates);
          if (!result?.error) {
            router.push("/profile/me");
          }
          return { error: result?.error };
        }}
        onCancel={() => router.back()}
      />
    </div>
  );
}
