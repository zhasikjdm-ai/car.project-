import { Badge } from "@/components/ui/ui";
import type { Problem } from "@/lib/data";

const tone = { Низкая: "green", Средняя: "amber", Высокая: "red" } as const;

export function ProblemCard({ problem }: { problem: Problem }) {
  return (
    <article className="rounded-xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-semibold">{problem.title}</h3>
        <Badge tone={tone[problem.severity]}>Серьёзность: {problem.severity.toLowerCase()}</Badge>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-ink-3">Симптомы</dt>
          <dd className="text-muted">{problem.symptoms}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink-3">Возможные причины</dt>
          <dd className="text-muted">{problem.causes}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink-3">Характерный пробег</dt>
          <dd className="text-muted">{problem.mileage}</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink-3">Ориентировочная стоимость</dt>
          <dd className="text-muted">{problem.cost} <span className="text-xs">(ориентир)</span></dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted">Источник: {problem.source ?? "не указан"}. Стоимость зависит от региона, сервиса и запчастей.</p>
    </article>
  );
}
