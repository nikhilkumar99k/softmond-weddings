import { clientIp, json, sameSite, tooMany } from "@/lib/api";
import { amountPaise, razorpay, razorpayError, razorpayKeyId, razorpayReady } from "@/lib/razorpay";

/**
 * POST /api/create-order — starts an online payment: makes a Razorpay order for the order form.
 * Body: { orderId: "SM-…", video: boolean }. The amount is worked out here from the plan, never sent by the browser.
 * Returns { ok, key (the public key id), order_id, amount (paise), currency }.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameSite(req)) return json({ ok: false, error: "Not allowed" }, 403);
  if (!razorpayReady()) return json({ ok: false, error: "Online payment is not available right now — please order on WhatsApp" }, 503);
  if (tooMany(`pay:${clientIp(req)}`, 20, 10 * 60_000)) return json({ ok: false, error: "Too many attempts — please wait a few minutes" }, 429);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Could not read the request" }, 400);
  }
  const receipt = typeof body.orderId === "string" ? body.orderId : "";
  if (!/^SM-\d{6}-\d{4}$/.test(receipt)) return json({ ok: false, error: "Missing order ID" }, 400);
  const amount = amountPaise({ video: body.video === true });
  if (!Number.isInteger(amount) || amount < 100) return json({ ok: false, error: "The amount must be at least ₹1" }, 400);

  try {
    const order = await razorpay().orders.create({ amount, currency: "INR", receipt, notes: { order: receipt, plan: body.video === true ? "Website + video" : "Website" } });
    return json({ ok: true, key: razorpayKeyId(), order_id: order.id, amount: Number(order.amount), currency: order.currency });
  } catch (e) {
    const err = razorpayError(e);
    console.error("razorpay create order failed", receipt, err.status, err.message);
    if (err.status === 401) return json({ ok: false, error: "Online payment is not available right now — please order on WhatsApp" }, 401);
    return json({ ok: false, error: "Could not start the payment — please try again" }, 500);
  }
}
