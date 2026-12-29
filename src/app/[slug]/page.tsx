import { notFound } from "next/navigation";
import Invitation from "@/components/Invitation";
import { couples } from "@/data/couples";
import { inviteFonts } from "@/lib/inviteFonts";
import { invitationMetadata } from "@/lib/meta";

/** A real couple's invitation: wedding-invitation.softmond.com/<slug> (one entry per order in src/data/couples.ts). */
export const dynamicParams = false;

export function generateStaticParams() {
  return couples.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = couples.find((c) => c.slug === slug);
  return w ? invitationMetadata(w, `/og/${slug}.jpg`) : {};
}

export default async function CouplePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = couples.find((c) => c.slug === slug);
  if (!w) notFound();
  return (
    // a plain box, not "contents": Next.js looks at this element to bring a page opened from a link to its top
    <div className={inviteFonts}>
      <Invitation wedding={w} />
    </div>
  );
}
