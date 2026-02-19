import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = await request.json();

    // 投稿情報を取得
    const { data: post } = await supabase
      .from("posts")
      .select("*, author:profiles(display_name)")
      .eq("id", postId)
      .single();

    if (!post || !post.is_paid) {
      return NextResponse.json(
        { error: "Post not found or not paid" },
        { status: 404 }
      );
    }

    // 既に購入済みか確認
    const { data: existing } = await supabase
      .from("purchases")
      .select("id")
      .eq("buyer_id", user.id)
      .eq("post_id", postId)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "Already purchased" },
        { status: 400 }
      );
    }

    // Stripe Checkout Session作成
    const session = await getStripe().checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "jpy",
            product_data: {
              name: `${post.author?.display_name}の有料コンテンツ`,
              description: post.content.substring(0, 100),
            },
            unit_amount: post.price,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/post/${postId}?purchased=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/post/${postId}`,
      metadata: {
        postId,
        buyerId: user.id,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
