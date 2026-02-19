export type Position = "PG" | "SG" | "SF" | "PF" | "C";
export type SkillLevel = "beginner" | "intermediate" | "advanced" | "pro";

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  position: Position | null;
  play_style: string | null;
  skill_level: SkillLevel | null;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  content: string;
  media_urls: string[];
  is_paid: boolean;
  price: number | null;
  created_at: string;
  updated_at: string;
  author?: Profile;
  likes_count?: number;
  is_liked?: boolean;
  is_purchased?: boolean;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Like {
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Purchase {
  id: string;
  buyer_id: string;
  post_id: string;
  stripe_payment_id: string;
  amount: number;
  created_at: string;
}

export interface Conversation {
  id: string;
  created_at: string;
  participants?: Profile[];
  last_message?: Message;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender?: Profile;
}

export const POSITIONS: { value: Position; label: string }[] = [
  { value: "PG", label: "ポイントガード" },
  { value: "SG", label: "シューティングガード" },
  { value: "SF", label: "スモールフォワード" },
  { value: "PF", label: "パワーフォワード" },
  { value: "C", label: "センター" },
];

export const SKILL_LEVELS: { value: SkillLevel; label: string }[] = [
  { value: "beginner", label: "初心者" },
  { value: "intermediate", label: "中級者" },
  { value: "advanced", label: "上級者" },
  { value: "pro", label: "プロ" },
];
