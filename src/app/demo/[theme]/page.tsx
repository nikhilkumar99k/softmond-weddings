import { notFound } from "next/navigation";
import Invitation from "@/components/Invitation";
import { demos } from "@/data/demos";
import { demoMetadata } from "@/lib/meta";
import { themeById, themes } from "@/lib/themes";
import type { ThemeId } from "@/lib/types";

export const dynamicParams = false;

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
  return (
    <>
      {/* inside a frame (the home page's hero phone plays this demo in one), the Softmond row and the order pill stay hidden */}
      <script dangerouslySetInnerHTML={{ __html: "try{if(window.self!==window.top)document.documentElement.dataset.framed=''}catch(e){document.documentElement.dataset.framed=''}" }} />
      <Invitation wedding={w} demo />
    </>
  );
}
