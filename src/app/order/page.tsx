import { Suspense } from "react";
import OrderForm from "@/components/order/OrderForm";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";

export const metadata = { title: "Order your invitation · Softmond Weddings" };

export default function OrderPage() {
  return (
    <div className="site-theme theme-root min-h-screen">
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
