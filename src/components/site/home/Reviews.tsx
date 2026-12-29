import { REVIEWS, type Review } from "@/data/reviews";
import Head from "./Head";

/** how each app draws a message that came in */
const LOOK = {
  WhatsApp: { page: "bg-[#EFEAE2]", bar: "bg-[#F6F5F3]", ring: "bg-[#25D366]", bubble: "rounded-[0.65rem] rounded-tl-none bg-white shadow-[0_1px_1px_rgba(11,20,26,0.16)]" },
  Instagram: { page: "bg-white", bar: "bg-white", ring: "bg-[linear-gradient(45deg,#F9A03F,#D6336C,#7B3FC4)]", bubble: "rounded-[1.15rem] bg-[#EFEFEF]" },
} as const;

/** one message: the customer's own screenshot, or their words in a small chat */
function Message({ r }: { r: Review }) {
  const look = LOOK[r.from];
  if (r.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={r.image.src} width={r.image.width} height={r.image.height} loading="lazy" alt={`${r.from} message from ${r.name}: ${r.messages.join(" ")}`} className="mt-auto h-auto w-full rounded-[1.1rem]" />
    );
  }
  return (
    <div className={`flex flex-1 flex-col overflow-hidden rounded-[1.1rem] text-left text-[#111B21] ${look.page}`}>
      <p className={`flex items-center gap-2.5 border-b border-black/[0.07] px-3 py-2 ${look.bar}`}>
        <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[0.9rem] font-medium text-white ${look.ring}`}>{r.name[0]}</span>
        <span className="min-w-0 truncate text-[0.95rem] font-medium leading-tight">{r.name}</span>
      </p>
      <blockquote className="flex min-h-[6.2rem] flex-1 flex-col items-start justify-end gap-1.5 p-3">
        {r.messages.map((m) => (
          <p key={m} className={`max-w-[94%] px-3 py-2 text-[0.98rem] leading-snug ${look.bubble}`}>{m}</p>
        ))}
      </blockquote>
    </div>
  );
}

/** What customers wrote, as small chat cards: a row to swipe on phones. Nothing at all until there is a real one in src/data/reviews.ts. */
export default function Reviews() {
  if (!REVIEWS.length) return null;
  return (
    <section id="reviews" data-place="reviews" data-track-view="saw_reviews" className="mt-14 border-t border-bone/10 py-12 sm:mt-20 sm:py-20">
      <Head label="Reviews" title="Messages from our couples." />
      <ul tabIndex={0} aria-label="Customer messages" className="mx-auto mt-7 flex max-w-[88rem] snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:scroll-px-8 sm:gap-5 sm:px-8 [&::-webkit-scrollbar]:hidden">
        {REVIEWS.map((r) => (
          <li key={r.name + r.month + r.messages[0]} className="flex w-[15.5rem] flex-col shrink-0 snap-start sm:w-[17rem]">
            <Message r={r} />
            <p className="mt-2.5 px-1 text-[0.9rem] leading-snug text-ash">{[r.city, `${r.from}, ${r.month}`].filter(Boolean).join(" · ")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
