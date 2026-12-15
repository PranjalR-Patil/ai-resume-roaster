const TONES = {
  good: { border: "border-emerald-500/30", dot: "bg-emerald-400", title: "text-emerald-300" },
  bad: { border: "border-red-500/30", dot: "bg-red-400", title: "text-red-300" },
  action: { border: "border-accent/40", dot: "bg-accent", title: "text-accent-soft" },
};

// One card with a title and a list of points. Set `numbered` for ordered steps.
export default function FeedbackCard({ title, items, tone = "bad", numbered = false }) {
  const t = TONES[tone];

  return (
    <section className={`rounded-2xl border ${t.border} bg-panel p-5 sm:p-6`}>
      <h3 className={`text-sm font-bold uppercase tracking-wider ${t.title}`}>{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3 text-[15px] leading-6 text-[#d6daf0]">
            {numbered ? (
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                {i + 1}
              </span>
            ) : (
              <span className={`mt-2.5 h-2 w-2 shrink-0 rounded-full ${t.dot}`} />
            )}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
