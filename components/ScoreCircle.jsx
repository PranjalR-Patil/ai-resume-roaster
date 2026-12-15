// A ring that fills up to the score (0-100). Colour goes pink -> amber -> green as the score improves.
export default function ScoreCircle({ score }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  const color = score < 40 ? "#ff5cb0" : score < 70 ? "#fbbf24" : "#34d399";

  return (
    <div className="relative h-36 w-36 shrink-0" role="img" aria-label={`Resume score ${score} out of 100`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#232c4a" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={radius} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-extrabold text-white">{score}</span>
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">out of 100</span>
      </div>
    </div>
  );
}
