import { PostForm } from "@/components/post/PostForm";

export default function NewPostPage() {
  return (
    <div>
      <div className="border-b border-gray-200 px-6 py-4">
        <h1 className="text-lg font-bold">新規投稿</h1>
      </div>
      <PostForm />
    </div>
  );
}
