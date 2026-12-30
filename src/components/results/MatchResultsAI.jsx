import ScoreRing from "./ScoreRing.jsx";

function PointCards({ title, points, tone }) {
  return (
    <section>
      <h3 className={`mb-2 text-sm font-semibold ${tone.text}`}>{title}</h3>
      <ul className="space-y-2">
        {points.map((p) => (
          <li key={p.title} className={`rounded-md border border-line border-l-4 bg-void p-3 ${tone.edge}`}>
            <p className="text-sm font-semibold text-text">{p.title}</p>
            <p className="mt-1 text-sm text-text-muted">{p.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function MatchResultsAI({ data }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <ScoreRing score={data.score} />
        <p className="text-sm leading-relaxed text-text-muted">{data.summary}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <PointCards title="Strengths" points={data.strengths} tone={{ text: "text-match", edge: "border-l-match" }} />
        <PointCards title="Gaps" points={data.gaps} tone={{ text: "text-gap", edge: "border-l-gap" }} />
      </div>

      <section className="rounded-md border border-line p-4">
        <h3 className="mb-2 text-sm font-semibold text-signal">What to fix next</h3>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-text-muted">
          {data.fixes.map((fix) => (
            <li key={fix}>{fix}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}