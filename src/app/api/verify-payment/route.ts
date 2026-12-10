import { json, sameSite } from "@/lib/api";
import { razorpayReady, signatureOk } from "@/lib/razorpay";

/**
 * POST /api/verify-payment — checks the signature Razorpay's checkout returns after a payment.
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }. { ok: true } only when the signature matches.
 * (The order itself is checked again when it's placed — src/app/api/order — so nothing here marks anything as paid.)
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameSite(req)) return json({ ok: false, error: "Not allowed" }, 403);
  if (!razorpayReady()) return json({ ok: false, error: "Online payment is not set up" }, 503);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Could not read the request" }, 400);
  }
  const s = (k: string) => (typeof body[k] === "string" ? (body[k] as string).slice(0, 100) : "");
  const orderId = s("razorpay_order_id");
  const paymentId = s("razorpay_payment_id");
  const signature = s("razorpay_signature");
  if (!orderId || !paymentId || !signature) return json({ ok: false, error: "Payment details are missing" }, 400);
  if (!signatureOk(orderId, paymentId, signature)) return json({ ok: false, error: "The payment could not be verified" }, 400);
  return json({ ok: true, orderId, paymentId });
}
