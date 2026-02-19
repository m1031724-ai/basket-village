import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getStripe } from "@/lib/stripe";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Stripe from "stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = headers().get("stripe-signature")!;

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const { postId, buyerId } = session.metadata || {};

    if (postId && buyerId) {
      const supabase = createServerSupabaseClient();
      await supabase.from("purchases").insert({
        buyer_id: buyerId,
        post_id: postId,
        stripe_payment_id: session.payment_intent as string,
        amount: session.amount_total || 0,
      });
    }
  }

  return NextResponse.json({ received: true });
}
