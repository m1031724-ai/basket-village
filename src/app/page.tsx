import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          <span className="text-orange-500">Basket</span>Village
        </h1>
        <p className="text-xl text-gray-600 mb-2">
          バスケットボール特化コミュニティSNS
        </p>
        <p className="text-gray-500 mb-10 max-w-md mx-auto">
          同じ熱量を持つプレイヤーとつながろう。
          スキルをシェアし、仲間を見つけ、バスケをもっと楽しく。
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/signup"
            className="bg-orange-500 text-white px-8 py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors"
          >
            無料で始める
          </Link>
          <Link
            href="/login"
            className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            ログイン
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-3xl mb-3">&#x1F3C0;</div>
            <h3 className="font-bold text-lg mb-2">バスケ専用プロフィール</h3>
            <p className="text-gray-500 text-sm">
              ポジション、プレースタイル、スキルレベルで自分をアピール
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-3xl mb-3">&#x1F4AC;</div>
            <h3 className="font-bold text-lg mb-2">コミュニティ</h3>
            <p className="text-gray-500 text-sm">
              投稿やDMで仲間と交流。フォローして最新情報をキャッチ
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-3xl mb-3">&#x1F4B0;</div>
            <h3 className="font-bold text-lg mb-2">有料コンテンツ</h3>
            <p className="text-gray-500 text-sm">
              スキル動画やトレーニングメニューを有料で共有・購入
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
