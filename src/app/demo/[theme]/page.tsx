import { notFound } from "next/navigation";
import Invitation from "@/components/Invitation";
import { demos } from "@/data/demos";
import { invitationMetadata } from "@/lib/meta";
import { themes } from "@/lib/themes";
import type { ThemeId } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return themes.map((t) => ({ theme: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ theme: string }> }) {
  const { theme } = await params;
  const w = demos[theme as ThemeId];
  return w ? invitationMetadata(w, `/themes/${theme}.jpg`) : {};
}

export default async function DemoPage({ params }: { params: Promise<{ theme: string }> }) {
  const { theme } = await params;
  const w = demos[theme as ThemeId];
  if (!w) notFound();
  return <Invitation wedding={w} demo />;
}
