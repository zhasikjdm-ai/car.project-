"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import { Badge, ButtonLink, EmptyState, Stars } from "@/components/ui/ui";
import { carTitle, formatDate, genHref, getCar, reviewOverall, type Review } from "@/lib/data";

const statusLabel = {
  published: { text: "Опубликован", tone: "green" },
  pending: { text: "На модерации", tone: "amber" },
  hidden: { text: "Скрыт", tone: "red" },
} as const;

export function MyReviewsView() {
  const [mine, setMine] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetch("/api/reviews?mine=1").then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить отзывы.");
      if (active && Array.isArray(data.reviews)) {
        setMine((data.reviews as (Review & { carId: string })[]).map(({ carId, ...review }) => {
          const [brand, model, generation] = carId.split("/");
          return { ...review, brand, model, generation };
        }));
      }
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : "Не удалось загрузить отзывы.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [reload]);

  return (
    <RequireRole>
      {() => (
        <section aria-labelledby="my-reviews">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="my-reviews" className="text-xl font-bold">Мои отзывы ({mine.length})</h2>
            <ButtonLink href="/reviews/new">Новый отзыв</ButtonLink>
          </div>
          {error && (
            <p role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">
              <span>{error}</span>
              <button type="button" onClick={() => setReload((value) => value + 1)} className="font-semibold underline">Повторить</button>
            </p>
          )}
          {loading ? (
            <p className="rounded-xl border border-line p-6 text-sm text-muted" role="status">Загружаем ваши отзывы…</p>
          ) : error ? null : mine.length === 0 ? (
            <EmptyState title="Вы ещё не писали отзывов" text="После отправки отзыв появится здесь." />
          ) : (
            <ul className="space-y-3">
              {mine.map((review) => {
                const car = getCar(review.brand, review.model, review.generation);
                const status = statusLabel[review.status];
                return (
                  <li key={review.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white p-4">
                    <div>
                      <Link href={genHref(review.brand, review.model, review.generation)} className="font-semibold hover:text-accent-dark hover:underline">
                        {review.carTitle ?? (car ? carTitle(car) : `${review.brand} ${review.model} ${review.generation}`)}
                      </Link>
                      <p className="text-sm text-muted">{formatDate(review.date)}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Stars value={reviewOverall(review)} />
                        <Badge tone={status.tone}>{status.text}</Badge>
                      </div>
                    </div>
                    <Link href={`/reviews/${review.id}/edit`} className="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:bg-mist">
                      Редактировать
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </RequireRole>
  );
}
