import type { Viewport } from "next";
import { notFound } from "next/navigation";
import Invitation from "@/components/Invitation";
import { demos } from "@/data/demos";
import { firstPicture, PHONE } from "@/lib/firstPicture";
import { inviteFonts } from "@/lib/inviteFonts";
import { demoMetadata } from "@/lib/meta";
import { themeById, themes } from "@/lib/themes";
import type { ThemeId } from "@/lib/types";

export const dynamicParams = false;

/** the whole screen, so the order bar can keep clear of the iPhone's home line (env(safe-area-inset-bottom)) */
export const viewport: Viewport = { themeColor: "#0C0B0A", viewportFit: "cover" };

export function generateStaticParams() {
  return themes.map((t) => ({ theme: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ theme: string }> }) {
  const { theme } = await params;
  const w = demos[theme as ThemeId];
  const t = themeById(theme as ThemeId);
  return w && t ? demoMetadata(t) : {};
}

export default async function DemoPage({ params }: { params: Promise<{ theme: string }> }) {
  const { theme } = await params;
  const w = demos[theme as ThemeId];
  if (!w) notFound();
  const picture = firstPicture(themeById(w.theme)!);
  return (
    // a plain box, not "contents": Next.js looks at this element to bring a page opened from a link to its top
    <div className={inviteFonts}>
      {/* inside a frame (the home page's hero phone plays this demo in one), the Softmond row and the order bar stay hidden */}
      <script dangerouslySetInnerHTML={{ __html: "try{if(window.self!==window.top)document.documentElement.dataset.framed=''}catch(e){document.documentElement.dataset.framed=''}" }} />
      {picture && <link rel="preload" as="image" href={`/phone${picture}`} media={PHONE} fetchPriority="high" />}
      <Invitation wedding={w} demo />
    </div>
  );
}
