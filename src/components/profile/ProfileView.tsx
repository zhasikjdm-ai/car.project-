"use client";

import Link from "next/link";
import { RequireRole } from "@/components/auth/RequireRole";
import { ProfileForm } from "@/components/forms/ProfileForm";
import { Badge, ButtonLink, EmptyState, Stars } from "@/components/ui/ui";
import { canModerate } from "@/lib/auth";
import { carTitle, formatDate, getCar, reviewOverall, type Review } from "@/lib/data";
import { useEffect, useState } from "react";

const statusLabel = {
  published: { text: "Опубликован", tone: "green" },
  pending: { text: "На модерации", tone: "amber" },
  hidden: { text: "Скрыт", tone: "red" },
} as const;

export function ProfileView() {
  const [mine, setMine] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState("");
  const [reloadReviews, setReloadReviews] = useState(0);
  useEffect(() => {
    let active = true;
    setLoadingReviews(true);
    setReviewsError("");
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
      if (active) setReviewsError(reason instanceof Error ? reason.message : "Не удалось загрузить отзывы.");
    }).finally(() => { if (active) setLoadingReviews(false); });
    return () => { active = false; };
  }, [reloadReviews]);
  return (
    <RequireRole>
      {(user) => {
        return (
          <div className="grid gap-8 lg:grid-cols-[20rem_1fr]">
            <aside className="h-fit rounded-xl border border-line p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-ink text-xl font-bold text-white" aria-hidden="true">
                  {user.name[0]}
                </span>
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <Badge>{user.role}</Badge>
                </div>
              </div>
              {canModerate(user.role) && (
                <Link href="/admin" className="mt-4 block rounded-lg bg-ink px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-ink-2">
                  Панель управления
                </Link>
              )}
              <div className="mt-6">
                <ProfileForm key={user.id} name={user.name} email={user.email} />
              </div>
            </aside>

            <section aria-labelledby="my-reviews">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 id="my-reviews" className="text-xl font-bold">Мои отзывы ({mine.length})</h2>
                <ButtonLink href="/reviews/new">Новый отзыв</ButtonLink>
              </div>
              {reviewsError && <p role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-800"><span>{reviewsError}</span><button type="button" onClick={() => setReloadReviews((n) => n + 1)} className="font-semibold underline">Повторить</button></p>}
              {loadingReviews ? (
                <p className="rounded-xl border border-line p-6 text-sm text-muted" role="status">Загружаем ваши отзывы…</p>
              ) : reviewsError ? null : mine.length === 0 ? (
                <EmptyState title="Вы ещё не писали отзывов" />
              ) : (
                <ul className="space-y-3">
                  {mine.map((r) => {
                    const car = getCar(r.brand, r.model, r.generation);
                    const st = statusLabel[r.status];
                    return (
                      <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
                        <div>
                          <p className="font-semibold">{r.carTitle ?? (car ? carTitle(car) : `${r.brand} ${r.model} ${r.generation}`)}</p>
                          <p className="text-sm text-muted">{formatDate(r.date)}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <Stars value={reviewOverall(r)} />
                            <Badge tone={st.tone}>{st.text}</Badge>
                          </div>
                        </div>
                        <Link href={`/reviews/${r.id}/edit`} className="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:bg-mist">
                          Редактировать
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        );
      }}
    </RequireRole>
  );
}
