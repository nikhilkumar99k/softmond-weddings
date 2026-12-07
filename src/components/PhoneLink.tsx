import { Phone } from "lucide-react";

/** "9876543210" → "98765 43210", the way numbers are usually read out in India */
export const formatPhone = (n: string) => `${n.slice(0, 5)} ${n.slice(5)}`;

/** A quiet tap-to-call number: thin gold phone, light lettering. */
export default function PhoneLink({ phone, className = "" }: { phone: string; className?: string }) {
  return (
    <a
      href={`tel:+91${phone}`}
      aria-label={`Call ${formatPhone(phone)}`}
      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded font-display text-[0.92rem] font-light tracking-[0.12em] text-ink-soft transition-colors duration-300 hover:text-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 ${className}`}
    >
      <Phone className="h-3.5 w-3.5 text-gold-deep" strokeWidth={1.5} aria-hidden="true" />
      {formatPhone(phone)}
    </a>
  );
}
