import Link from "next/link";
import { Badge, Stars } from "@/components/ui/ui";
import { ReportReview } from "@/components/reviews/ReportReview";
import {
  formatDate,
  formatMoney,
  getCar,
  genHref,
  ratingLabels,
  reviewOverall,
  carTitle,
  type Ratings,
  type Review,
} from "@/lib/data";

export function ReviewCard({ review, showCar = false }: { review: Review; showCar?: boolean }) {
  const car = getCar(review.brand, review.model, review.generation);
  const overall = reviewOverall(review);
  return (
    <article className="rounded-xl border border-line bg-white p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {showCar && (car || review.carTitle) && (
            <Link
              href={genHref(review.brand, review.model, review.generation)}
              className="text-sm font-semibold text-accent-dark hover:underline"
            >
              {review.carTitle ?? (car ? carTitle(car) : `${review.brand} ${review.model} ${review.generation}`)}
            </Link>
          )}
          <p className="font-semibold">{review.author}</p>
          <p className="text-sm text-muted">
            <time dateTime={review.date}>{formatDate(review.date)}</time>
          </p>
        </div>
        <div className="text-right">
          <Stars value={overall} />
          <p className="mt-0.5 text-sm font-semibold">{overall.toFixed(1)} из 5</p>
        </div>
      </header>

      <ul className="mt-3 flex flex-wrap gap-2">
        <li><Badge>Владение: {review.ownership}</Badge></li>
        <li><Badge>{review.year} г.</Badge></li>
        <li><Badge>{review.trim}</Badge></li>
        <li><Badge>{review.mileage.toLocaleString("ru-RU")} км</Badge></li>
        <li><Badge>Обслуживание: {formatMoney(review.yearlyCost)}/год</Badge></li>
      </ul>

      <p className="mt-4 text-ink-3">{review.text}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-green-50 p-3 text-sm">
          <p className="font-semibold text-green-900">Достоинства</p>
          <p className="mt-1 text-green-950">{review.pros}</p>
        </div>
        <div className="rounded-lg bg-red-50 p-3 text-sm">
          <p className="font-semibold text-red-900">Недостатки</p>
          <p className="mt-1 text-red-950">{review.cons}</p>
        </div>
      </div>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-medium text-ink-3">Оценки по категориям</summary>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
          {(Object.keys(ratingLabels) as (keyof Ratings)[]).map((k) => (
            <li key={k} className="flex justify-between border-b border-line py-1">
              <span>{ratingLabels[k]}</span>
              <span className="font-semibold">{review.ratings[k]}/5</span>
            </li>
          ))}
        </ul>
      </details>

      <footer className="mt-4 flex items-center justify-between text-sm text-muted">
        <span>Полезно: {review.helpful}</span>
        <div className="flex items-center gap-4">
          <ReportReview reviewId={review.id} />
          <Link href="/reviews/new" className="hover:text-ink hover:underline">Оставить свой отзыв</Link>
        </div>
      </footer>
    </article>
  );
}
