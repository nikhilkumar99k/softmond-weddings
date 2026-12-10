/**
 * Razorpay online payments (server only — never import this from a page).
 *
 * Settings (.env locally; Vercel → Settings → Environment Variables in production; never in the code):
 *   RAZORPAY_KEY_ID              the key id (rzp_test_… for test mode, rzp_live_… for real payments)
 *   RAZORPAY_KEY_SECRET          its secret — stays on the server
 *   (the browser gets the public key id from /api/create-order, so no NEXT_PUBLIC_ variable is needed)
 */
import crypto from "node:crypto";
import Razorpay from "razorpay";
import { amount, type Order } from "./order";

const KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";

export const razorpayReady = () => !!(KEY_ID && KEY_SECRET);
/** the public key id (safe to send to the browser) */
export const razorpayKeyId = () => KEY_ID;

let client: Razorpay | null = null;
export const razorpay = () => (client ??= new Razorpay({ key_id: KEY_ID, key_secret: KEY_SECRET }));

/** what an order costs, in paise — always worked out here, never taken from the browser */
export const amountPaise = (o: Pick<Order, "video">) => amount(o) * 100;

/** Razorpay's signature: HMAC-SHA256 of "order_id|payment_id" with the key secret */
export function signatureOk(orderId: string, paymentId: string, signature: string) {
  if (!KEY_SECRET || !orderId || !paymentId || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const want = crypto.createHmac("sha256", KEY_SECRET).update(`${orderId}|${paymentId}`).digest();
  return crypto.timingSafeEqual(want, Buffer.from(signature, "hex"));
}

/** the error Razorpay's SDK throws: { statusCode, error: { code, description } } */
export function razorpayError(e: unknown) {
  const x = (e ?? {}) as { statusCode?: number; error?: { description?: string } };
  return { status: typeof x.statusCode === "number" ? x.statusCode : 0, message: x.error?.description || (e as Error)?.message || "unknown error" };
}

const within = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error("timed out")), ms))]);

/**
 * Checks an order's online payment before it is accepted: the signature must match, and the Razorpay order
 * must be the one made for this order ID and amount (so one payment can't be reused for another order).
 *   "paid"        verified, and Razorpay shows the order as paid
 *   "unconfirmed" the signature matches, but Razorpay couldn't be asked (or hasn't captured it yet)
 *   "bad"         doesn't match — the order is refused
 */
export async function checkPayment(o: Order): Promise<"paid" | "unconfirmed" | "bad"> {
  const p = o.payment.razorpay;
  if (!p || !signatureOk(p.orderId, p.paymentId, p.signature)) return "bad";
  try {
    const r = await within(razorpay().orders.fetch(p.orderId), 10_000);
    if (r.receipt !== o.id || Number(r.amount) < amountPaise(o)) return "bad";
    return r.status === "paid" ? "paid" : "unconfirmed";
  } catch (e) {
    console.error("razorpay order check failed", o.id, razorpayError(e).message);
    return "unconfirmed";
  }
}
