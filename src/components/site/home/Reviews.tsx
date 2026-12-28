import { REVIEWS } from "@/data/reviews";
import Head from "./Head";

/** What customers wrote. Nothing at all until there is a real review in src/data/reviews.ts. */
export default function Reviews() {
  if (!REVIEWS.length) return null;
  return (
    <section id="reviews" data-place="reviews" className="border-t border-bone/10 py-14 sm:py-24">
      <Head label="Reviews" title="From our couples." />
      <div className="mx-auto mt-8 grid max-w-[88rem] px-5 sm:px-8 md:grid-cols-12">
        <ul className="grid gap-4 md:col-span-9 md:col-start-4 md:grid-cols-2 md:gap-5">
          {REVIEWS.map((r) => (
            <li key={r.name + r.month} className="glass rounded-[1.6rem] p-6 sm:p-8">
              <blockquote className="text-[1.08rem] leading-relaxed text-bone">{r.text}</blockquote>
              <p className="mt-5 text-[0.95rem] text-ash">
                <span className="block text-bone/90">{[r.name, r.city].filter(Boolean).join(", ")}</span>
                {r.from}, {r.month}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
