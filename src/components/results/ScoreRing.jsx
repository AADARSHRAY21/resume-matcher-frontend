import { motion } from "framer-motion";

export default function ScoreRing({ score }) {
  const color = score >= 70 ? "text-match" : score >= 40 ? "text-signal" : "text-gap";

  return (
    <div className="relative h-32 w-32 shrink-0" role="img" aria-label={`Match score ${score} out of 100`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="44" fill="none" strokeWidth="8" className="stroke-line" />
        <motion.circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          className={color}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: score / 100 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-mono text-3xl font-semibold ${color}`}>{score}</span>
        <span className="text-xs text-text-muted">AI match</span>
      </div>
    </div>
  );
}