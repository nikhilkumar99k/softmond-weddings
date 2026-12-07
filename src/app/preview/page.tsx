import LivePreview from "@/components/order/LivePreview";

export const metadata = { title: "Live preview · Softmond Weddings", robots: { index: false, follow: false } };

/** The order form shows this page inside its phone: the customer's invitation, updating as they type. */
export default function PreviewPage() {
  return <LivePreview />;
}
