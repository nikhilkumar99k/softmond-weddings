"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { coupleLine, monogram, navLinks } from "@/lib/format";
import { useWedding } from "./WeddingContext";
import { LangToggle, T } from "./Lang";

export default function Navbar() {
  const w = useWedding();
  const [m1, m2] = monogram(w);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("#home");

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      // tuck the bar away while reading downwards, bring it back on the way up
      if (y > last + 8 && y > 200) setHidden(true);
      else if (y < last - 8 || y < 200) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    navLinks.forEach((l) => {
      const el = document.querySelector(l.href);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-[var(--demo-bar,0px)] z-50 transition-all duration-500 ${hidden ? "-translate-y-full" : "translate-y-0"} ${
        scrolled ? "border-b border-gold/25 bg-ivory/90 shadow-[0_8px_30px_-20px_rgba(86,20,32,.4)] backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="#home" className="rounded-full bg-ivory/90 px-3 py-0.5 font-script text-2xl text-maroon shadow-[0_2px_10px_-4px_rgba(86,20,32,.3)]" aria-label={`${coupleLine(w)} — home`}>
          {m1}<span className="text-gold">&amp;</span>{m2}
        </a>

        {/* section links on large screens only — phones just scroll */}
        <ul className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={active === l.href ? "true" : undefined}
                className={`relative px-3 py-2 font-display text-xs uppercase tracking-[0.16em] transition-colors hover:text-maroon ${
                  active === l.href ? "text-maroon" : "text-ink-soft"
                }`}
              >
                <T en={l.label} hi={l.labelHi} />
                {active === l.href && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-px bg-gold" />}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <LangToggle />
          <a href="#events" className="btn-primary hidden !px-5 !py-2.5 lg:inline-flex">
            <T en="Events" hi="कार्यक्रम" />
          </a>
        </div>
      </nav>
    </header>
  );
}
