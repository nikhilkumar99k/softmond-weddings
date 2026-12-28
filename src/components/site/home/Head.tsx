/** A section's opening: a short label in the left column, the heading in the rest. Plain text: it can be read at once. */
export default function Head({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[88rem] gap-3 px-5 sm:px-8 md:grid-cols-12 md:gap-6">
      <p className="text-[0.95rem] text-ash md:col-span-3 md:pt-3">{label}</p>
      <div className="md:col-span-9">
        <h2 className="display text-balance text-[clamp(2.1rem,5vw,4.6rem)] text-bone">{title}</h2>
        {children}
      </div>
    </div>
  );
}
