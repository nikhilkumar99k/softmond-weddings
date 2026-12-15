import { Suspense } from "react";
import { siteFonts } from "@/lib/siteFonts";
import OrderForm from "@/components/order/OrderForm";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";

export const metadata = { title: "Order your invitation · Softmond Weddings" };

/** the browser bar matches the site header (the root layout's red is for the invitations) */
export const viewport = { themeColor: "#0C0B0A" };

export default function OrderPage() {
  return (
    <div className={`site-theme theme-root min-h-screen ${siteFonts}`}>
      <SiteHeader />
      <main className="texture-buti min-h-screen">
        <Suspense fallback={null}>
          <OrderForm />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
