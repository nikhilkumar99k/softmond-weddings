"use client";

import { flowersOf } from "@/lib/themes";
import { Home } from "lucide-react";
import { splitPair } from "@/lib/format";
import type { Person, Wedding } from "@/lib/types";
import { useArt, useTheme, useWedding } from "../WeddingContext";
import Art, { Corners, GoldDivider, type ArtName } from "../Art";
import { Bloom, Reveal, SectionHeading } from "../ui";
import { T } from "../Lang";
import PhoneLink from "../PhoneLink";

type Variant = "figures" | "medallions" | "names";

function PersonCard({ side, p, figure, symbol, variant, noSymbol = false }: { side: "Bride" | "Groom"; p: Person; figure: ArtName; symbol: ArtName; variant: Variant; noSymbol?: boolean }) {
  const flower = flowersOf(useTheme())[0];
  if (variant === "names")
    // Minimal: no picture, no card — just the words, beautifully spaced
    return (
      <Reveal y={14} delay={0.1} className="flex h-full flex-col items-center px-2 py-6 text-center">
        <p className="font-display text-[0.65rem] uppercase tracking-[0.35em] text-ink-soft">
          <T en={`The ${side}`} hi={side === "Bride" ? "वधू" : "वर"} />
        </p>
        <p className="mt-4 font-serif text-5xl font-normal tracking-wide text-ink sm:text-6xl">
          <T en={p.name} hi={p.nameHi} />
        </p>
        <div className="my-6 h-px w-12 bg-gold" aria-hidden="true" />
        <p className="font-serif text-lg italic text-ink-soft">
          <T en={p.relation} hi={p.relationHi} />
        </p>
        <p className="mt-1 font-serif text-xl leading-snug text-ink">
          <T en={<>{splitPair(p.parents)[0]}<br />{splitPair(p.parents)[1]}</>} hi={<>{splitPair(p.parentsHi)[0]}<br />{splitPair(p.parentsHi)[1]}</>} />
        </p>
        <p className="mt-4 font-serif text-base text-ink-soft">
          <T en={p.address.replace(/-/g, "\u2011")} hi={p.addressHi.replace(/-/g, "\u2011")} />
        </p>
      </Reveal>
    );
  if (variant === "medallions")
    // a round portrait medallion instead of the full-length figure
    return (
      <Reveal y={20} delay={0.1} className="ornate-card group relative flex h-full flex-col items-center px-6 pb-9 pt-8 text-center sm:px-10">
        <div className="relative h-44 w-44 overflow-hidden rounded-full border-2 border-gold/70 bg-[radial-gradient(circle_at_50%_40%,rgb(var(--c-on-art-fill)),rgb(var(--c-champagne)))] shadow-card sm:h-52 sm:w-52">
          <span className="pointer-events-none absolute inset-1.5 z-10 rounded-full border border-gold/40" aria-hidden="true" />
          <Art name={figure} decorative={false} sizes="260px" className="absolute left-1/2 top-[6%] h-[175%] w-auto max-w-none -translate-x-1/2 transition duration-700 group-hover:scale-105" />
        </div>
        {!noSymbol && (
          <div className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full border border-gold/60 bg-ivory shadow-card">
            <Art name={symbol} sizes="48px" className="h-auto w-[70%]" />
          </div>
        )}
        <p className="eyebrow mt-4">
          <T en={`The ${side}`} hi={side === "Bride" ? "वधू" : "वर"} />
        </p>
        <p className="mt-1 font-script text-6xl text-maroon">
          <T en={p.name} hi={p.nameHi} />
        </p>
        <GoldDivider className="my-3 w-40" />
        <p className="font-serif text-lg italic text-ink-soft">
          <T en={p.relation} hi={p.relationHi} />
        </p>
        <p className="mt-1 font-serif text-xl leading-snug text-maroon">
          <T en={<>{splitPair(p.parents)[0]}<br />{splitPair(p.parents)[1]}</>} hi={<>{splitPair(p.parentsHi)[0]}<br />{splitPair(p.parentsHi)[1]}</>} />
        </p>
        <p className="mt-4 max-w-[18rem] text-balance font-serif text-base leading-relaxed text-ink-soft">
          <Home className="mr-1.5 inline h-4 w-4 -translate-y-0.5 text-gold-deep" aria-hidden="true" />
          <T en={p.address.replace(/-/g, "\u2011")} hi={p.addressHi.replace(/-/g, "\u2011")} />
        </p>
      </Reveal>
    );
  return (
    // pt-12 leaves room for the round badge, so the card itself fills its grid cell exactly
    <div className="h-full pt-12">
    <Reveal
      x={side === "Bride" ? -70 : 70}
      y={0}
      delay={0.1}
      className="ornate-card group relative flex h-full flex-col items-center px-6 pb-9 pt-16 text-center sm:px-10"
    >
      {/* symbol badge sitting on the card's top edge */}
      <div className="absolute left-1/2 top-0 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold/60 bg-ivory shadow-card">
        <span className="pointer-events-none absolute inset-1.5 rounded-full border border-gold/30" aria-hidden="true" />
        <Art name={noSymbol ? flower : symbol} sizes="80px" className={`relative h-auto ${noSymbol ? "w-[45%]" : "w-[70%]"}`} />
      </div>
      {/* dulhan / dulha illustration */}
      <div className="flex h-64 items-end justify-center sm:h-72">
        <Art name={figure} decorative={false} sizes="200px" className="h-full w-auto transition duration-700 group-hover:scale-[1.03]" />
      </div>
      <p className="eyebrow mt-5">
        <T en={`The ${side}`} hi={side === "Bride" ? "वधू" : "वर"} />
      </p>
      <p className="mt-1 font-script text-6xl text-maroon sm:text-7xl">
        <T en={p.name} hi={p.nameHi} />
      </p>
      <GoldDivider className="my-3 w-44" />
      <p className="font-serif text-lg italic text-ink-soft">
        <T en={p.relation} hi={p.relationHi} />
      </p>
      <p className="mt-1 font-serif text-xl leading-snug text-maroon">
        <T
          en={<>{splitPair(p.parents)[0]}<br />{splitPair(p.parents)[1]}</>}
          hi={<>{splitPair(p.parentsHi)[0]}<br />{splitPair(p.parentsHi)[1]}</>}
        />
      </p>
      <p className="mt-5 max-w-[18rem] text-balance font-serif text-base leading-relaxed text-ink-soft lg:max-w-none">
        <Home className="mr-1.5 inline h-4 w-4 -translate-y-0.5 text-gold-deep" aria-hidden="true" />
        <T en={p.address.replace(/-/g, "\u2011")} hi={p.addressHi.replace(/-/g, "\u2011")} />
      </p>
    </Reveal>
    </div>
  );
}

/** "Smt. Kavita Sharma" → ["Smt.", "Kavita Sharma"]: the title is set smaller so the name itself leads */
function titled(full: string) {
  full = full.replace(/\s*(&|एवं)$/, ""); // splitPair leaves the joiner on the first half; the plaque draws its own
  const i = full.indexOf(" ");
  return [full.slice(0, i), full.slice(i + 1)] as const;
}

function HostName({ full, hi = false }: { full: string; hi?: boolean }) {
  const [title, name] = titled(full);
  return (
    <span className="block text-balance">
      <span className={`mr-2 font-serif text-gold-deep ${hi ? "text-lg sm:text-xl" : "text-lg italic sm:text-xl"}`}>{title}</span>
      <span className="text-shine -my-1 inline-block py-1 font-serif text-[1.75rem] leading-tight sm:text-[2.3rem]">{name}</span>
    </span>
  );
}

/** The bride's parents, who send this invitation: open on the page, names lit by a passing gold glint. */
function Hosts({ hosts }: { hosts: NonNullable<Wedding["family"]["hosts"]> }) {
  const [mother, father] = splitPair(hosts.names);
  const [motherHi, fatherHi] = splitPair(hosts.namesHi || hosts.names);
  const pick = useArt();
  const line = "h-px w-12 bg-gradient-to-r from-transparent to-gold sm:w-20";
  return (
    <Reveal className="relative mx-auto mt-20 max-w-xl text-center">
      {/* soft golden halo behind the names, in place of a card */}
      <div
        aria-hidden="true"
        className="deco pointer-events-none absolute inset-x-[-10%] bottom-[-12%] top-[22%] -z-10 bg-[radial-gradient(closest-side,rgb(var(--c-wash)/0.55),rgb(var(--c-wash)/0.18)_60%,transparent)]"
      />

      <p className="hosts-plain mb-6 hidden font-display text-[0.7rem] uppercase tracking-[0.35em] text-ink-soft">
        <T en={hosts.english} hi={hosts.hindi} />
      </p>
      {/* "Lovingly Invited by" on its ribbon scroll, as printed on the card */}
      <div className="deco relative mx-auto mb-4 max-w-md [container-type:inline-size]">
        <Art name={pick("floral_ribbon_scroll_banner")} sizes="(min-width: 640px) 448px, 90vw" className="h-auto w-full" />
        {/* the ribbon's middle is see-through: a soft cream band keeps the words readable on every colour */}
        <div aria-hidden="true" className="absolute inset-x-[20%] top-[24%] bottom-[40%] rounded-[40%] bg-[rgb(var(--c-on-art-fill)/0.94)] blur-[3px]" />
        <div className="absolute inset-x-[22%] top-[22%] bottom-[38%] flex items-center justify-center text-center">
          <p className="text-[rgb(var(--c-on-art))]">
            <T
              en={<span className="whitespace-nowrap font-script text-2xl [font-size:6.6cqw]">{hosts.english}</span>}
              hi={<span className="whitespace-nowrap font-deva text-xl [font-size:clamp(1.05rem,5.6cqw,1.5rem)]">{hosts.hindi}</span>}
            />
          </p>
        </div>
      </div>

      <Reveal delay={0.3} y={14}>
        <T block en={<HostName full={mother} />} hi={<HostName full={motherHi} hi />} />
      </Reveal>
      {father && (
      <Reveal delay={0.45} y={0} className="my-2 flex items-center justify-center gap-3">
        <span className={line} />
        <T en={<span className="font-script text-4xl leading-none text-gold-deep">&amp;</span>} hi={<span className="font-deva text-xl text-gold-deep">एवं</span>} />
        <span className={`${line} rotate-180`} />
      </Reveal>
      )}
      {father && (
      <Reveal delay={0.6} y={14}>
        <T block en={<HostName full={father} />} hi={<HostName full={fatherHi} hi />} />
      </Reveal>
      )}
      <Reveal delay={0.75} y={10} className="mt-4">
        {hosts.phone && <PhoneLink phone={hosts.phone} />}
      </Reveal>

      <GoldDivider className="mx-auto mt-6 w-40 sm:w-48" />
    </Reveal>
  );
}

export default function Family() {
  const { family, couple } = useWedding();
  const { art } = useTheme();
  const pick = useArt();
  const variant = art.layout.family;
  // each theme dresses the couple in its own tradition (North Indian, South Indian, Nikah…)
  const fig = art.figures ?? { bride: "indian_wedding_bride_dulhan", groom: "indian_wedding_groom_dulha" };
  const noSymbols = art.symbols === null || !!art.figures;
  const bride = <PersonCard side="Bride" p={family.bride} figure={fig.bride} symbol="bride_symbol_maang_tikka_nath" variant={variant} noSymbol={noSymbols} />;
  const groom = <PersonCard side="Groom" p={family.groom} figure={fig.groom} symbol="groom_symbol_safa_kalgi" variant={variant} noSymbol={noSymbols} />;
  return (
    <section id="family" aria-label="Families" className="texture-buti ornate-top relative isolate overflow-hidden pb-24 pt-36 sm:pb-32 sm:pt-44 lg:pt-36">
      <Corners name={pick("corner_vine_hanging_lantern")} swap className="w-20 sm:w-28 lg:w-36" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow={<T en="Two Families, One Celebration" hi="दो परिवार, एक उत्सव" />}
          title={<T en="With Love & Blessings" hi="स्नेह एवं आशीर्वाद सहित" />}
          intro={<T en="Two families, joined by love and tradition, invite you to share in their joy." hi="प्रेम और परंपरा से जुड़े दो परिवार, आपको अपनी खुशियों में शामिल होने के लिए आमंत्रित करते हैं।" />}
        />

        <div className="grid items-stretch gap-8 md:grid-cols-[1fr_auto_1fr]">
          {couple.first === "groom" ? groom : bride}
          {variant === "names" ? (
            <div className="flex items-center justify-center font-serif text-4xl italic text-gold-deep">&amp;</div>
          ) : (
            <Bloom className={`flex items-center justify-center self-stretch ${variant === "figures" ? "md:pt-12" : ""}`}>
              <span className="relative flex h-28 w-28 items-center justify-center">
                <Art name={pick("gold_mandala_monogram_crest")} sizes="120px" className={`absolute inset-0 h-full w-full animate-[spinSlow_40s_linear_infinite] ${variant === "medallions" ? "opacity-60" : ""}`} />
                <span className="relative font-script text-5xl text-maroon">&amp;</span>
              </span>
            </Bloom>
          )}
          {couple.first === "groom" ? bride : groom}
        </div>

        {/* invitation family circle — exactly as printed on the card */}
        {family.hosts && <Hosts hosts={family.hosts} />}

        <div className={`mt-10 grid gap-6 ${family.circles.length >= 3 ? "sm:grid-cols-3" : family.circles.length === 2 ? "mx-auto max-w-3xl sm:grid-cols-2" : "mx-auto max-w-md"}`}>
          {family.circles.map((c, i) => (
            <Reveal key={c.english} delay={i * 0.1} className="flex flex-col items-center rounded-2xl border border-gold/30 bg-ivory/70 px-4 py-7 text-center transition duration-500 hover:-translate-y-1 hover:shadow-card lg:px-6">
              <p className="text-maroon">
                <T en={<span className="font-script text-[1.7rem] leading-tight">{c.english}</span>} hi={<span className="font-deva text-xl">{c.hindi}</span>} />
              </p>
              <ul className="mt-4 space-y-1 font-serif text-base text-ink-soft lg:text-lg">
                {c.names.map((n, j) => (
                  <li key={n}>
                    <T en={n} hi={c.namesHi[j] || n} />
                  </li>
                ))}
              </ul>
              {c.phone && <PhoneLink phone={c.phone} className="mt-4" />}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
