"use client";

import { DEFAULT_CLOSING } from "@/lib/themes";
import { AnimatePresence, motion } from "framer-motion";
import { Flower2, Heart } from "lucide-react";
import { useState } from "react";
import { celebrate, celebrateFrom } from "../Celebration";
import { mainEventOf, names, navLinks } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { useArt, useTheme, useWedding } from "../WeddingContext";
import { T } from "../Lang";
import { currentUrl, whatsappShareUrl } from "@/lib/share";
import Art, { Corners, GoldDivider } from "../Art";
import { Reveal } from "../ui";
import WhatsAppIcon from "../WhatsAppIcon";
import Hashtag from "../Hashtag";
import PhoneLink from "../PhoneLink";

/** Guests shower the couple with flowers — a joyful, tappable blessing. */
function ShowerBlessings() {
  const [a, b] = names(useWedding());
  const [count, setCount] = useState(0);
  return (
    <Reveal className="mx-auto mt-12 flex max-w-md flex-col items-center">
      <p className="font-serif text-lg italic text-ink-soft">
        <T en="Send your blessings to the couple" hi="नव दंपति को अपना आशीर्वाद भेजें" />
      </p>
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.94 }}
        onClick={(e) => {
          celebrate({ mode: "shower" });
          celebrateFrom(e.currentTarget, 18);
          setCount((c) => c + 1);
        }}
        className="btn-primary mt-4 !px-7 !py-3.5"
      >
        <Flower2 className="h-5 w-5" aria-hidden="true" />
        <T en="Shower Blessings" hi="पुष्प वर्षा करें" />
      </motion.button>
      <div className="mt-4 min-h-[3.5rem]" aria-live="polite">
        <AnimatePresence mode="wait">
          {count > 0 && (
            <motion.p
              key={count}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4 }}
              className="text-balance font-serif text-lg text-maroon"
            >
              <T
                en={`Thank you! Your blessings are on their way to ${a.en} & ${b.en} 🌸`}
                hi={`धन्यवाद! आपका आशीर्वाद ${a.hi} और ${b.hi} तक पहुँच रहा है 🌸`}
              />
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  );
}

export default function Footer() {
  const { art } = useTheme();
  const pick = useArt();
  const closing = art.closing === undefined ? DEFAULT_CLOSING : art.closing;
  const w = useWedding();
  const { closingMessage, closingMessageHi, contacts } = w;
  const [a, b] = names(w);
  const main = mainEventOf(w);
  return (
    <footer>
      {/* closing band — the welcome arch and the theme's welcome pieces (shagun thali & mithai by default) */}
      <div className="texture-jaali ornate-top relative isolate overflow-hidden px-4 pb-10 pt-14 text-center sm:pt-16">
        <Corners name={art.corner} className="w-24 sm:w-36" />
        <Reveal className="relative mx-auto max-w-4xl">
          <Art name={pick("hero_welcome_arch_gate")} sizes="(min-width: 768px) 900px, 100vw" className="deco mx-auto h-auto w-full" />
          <div className="closing-words mx-auto mt-6 max-w-xl sm:absolute sm:inset-x-[24%] sm:bottom-[8%] sm:top-[30%] sm:mt-0 sm:flex sm:flex-col sm:items-center sm:justify-center">
            <p className="text-maroon">
              <T en={<span className="font-script text-4xl sm:text-[clamp(1.8rem,3.6vw,2.5rem)]">A Heartfelt Invitation</span>} hi={<span className="font-deva text-2xl sm:text-3xl">॥ सादर आमंत्रण ॥</span>} />
            </p>
            <GoldDivider className="mx-auto my-3 w-48" />
            <p className="font-serif text-xl italic leading-relaxed text-ink sm:text-lg md:text-xl lg:text-2xl"><T en={`“${closingMessage}”`} hi={`“${closingMessageHi}”`} />
            </p>
          </div>
        </Reveal>
        {closing && (
          <Reveal className="deco mt-10 flex items-end justify-center gap-4 sm:gap-10">
            <Art name={closing[0]} sizes="220px" className="h-auto w-28 sm:w-40" />
            <Art name={closing[1]} sizes="200px" className="h-auto w-24 sm:w-32" />
            <Art name={closing[2]} sizes="240px" className="h-auto w-32 sm:w-48" />
          </Reveal>
        )}
        <ShowerBlessings />
      </div>

      <Hashtag />

      <div className="texture-buti relative isolate overflow-hidden border-t border-gold/40 bg-champagne pb-28 pt-14 text-center sm:pb-32">
        <div className="absolute inset-x-0 top-1.5 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" aria-hidden="true" />
        <Corners name={art.corner} bottom className="w-24 sm:w-36 lg:w-44" />

        <Reveal className="mx-auto max-w-2xl px-4">
          <Art name={pick("gold_mandala_monogram_crest")} sizes="140px" className="deco mx-auto h-24 w-24 sm:h-28 sm:w-28" />
          <p className="mt-2 text-balance font-script text-[clamp(2.1rem,12vw,4.5rem)] text-maroon">
            <T en={a.en} hi={a.hi} /> <span className="text-gold-deep">&amp;</span>{" "}
            <T en={b.en} hi={b.hi} />
          </p>
          <GoldDivider className="mx-auto mt-1 w-52" />
          <p className="mt-3 font-display text-base font-light tracking-[0.3em] text-ink">
            <T en={main.dateLabel.toUpperCase()} hi={main.dateLabelHi} />
          </p>

          <a
            href={whatsappShareUrl(w, SITE_URL)}
            onClick={(e) => {
              e.currentTarget.href = whatsappShareUrl(w, currentUrl());
              celebrateFrom(e.currentTarget);
            }}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary mt-8"
          >
            <WhatsAppIcon className="h-4 w-4" /> <T en="Share on WhatsApp" hi="व्हाट्सऐप पर भेजें" />
          </a>

          {/* who to call */}
          <div className="mt-10">
            <p className="eyebrow">
              <T en="Contact" hi="संपर्क सूत्र" />
            </p>
            <ul className="mt-4 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-10">
              {contacts.map((c) => (
                <li key={c.phone} className="flex flex-col items-center gap-2">
                  <span className="font-serif text-lg text-ink">
                    <T en={c.name} hi={c.nameHi} />
                  </span>
                  <PhoneLink phone={c.phone} />
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="mt-10">
            <ul className="flex flex-wrap justify-center gap-x-3 gap-y-2 sm:gap-x-6">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="font-display text-[0.68rem] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-maroon sm:text-xs sm:tracking-[0.22em]">
                    <T en={l.label} hi={l.labelHi} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <p className="mt-10 inline-flex items-center gap-2 font-serif text-lg italic text-ink-soft">
            <T
              en={<>Made with <Heart className="mx-1 inline h-4 w-4 -translate-y-px fill-blush-deep text-blush-deep" aria-label="love" /> Love for {a.en} &amp; {b.en}</>}
              hi={<>{a.hi} &amp; {b.hi} के लिए <Heart className="mx-1 inline h-4 w-4 -translate-y-px fill-blush-deep text-blush-deep" aria-label="प्रेम" /> प्रेम से बनाया गया</>}
            />
          </p>
        </Reveal>
      </div>
    </footer>
  );
}
