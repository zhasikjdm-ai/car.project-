import Link from "next/link";
import type { ReactNode } from "react";
import { ratingLabels, type Ratings } from "@/lib/data";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function Breadcrumbs({
  items,
  dark = false,
}: {
  items: { label: string; href?: string }[];
  dark?: boolean;
}) {
  return (
    <nav aria-label="Навигация по разделам" className={`text-sm ${dark ? "text-white/65" : "text-muted"}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {it.href ? (
              <Link href={it.href} className={`hover:underline ${dark ? "hover:text-white" : "hover:text-ink"}`}>
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className={dark ? "text-white" : "text-ink"}>
                {it.label}
              </span>
            )}
            {i < items.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({
  title,
  subtitle,
  crumbs,
  children,
}: {
  title: string;
  subtitle?: string;
  crumbs?: { label: string; href?: string }[];
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-line bg-mist">
      <Container className="py-8 sm:py-10">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 max-w-2xl text-muted">{subtitle}</p>}
          </div>
          {children}
        </div>
      </Container>
    </header>
  );
}

export function Stars({ value, className = "" }: { value: number; className?: string }) {
  const full = Math.round(value);
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={`Оценка ${value.toFixed(1)} из 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
          <path
            d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L1.4 7.8l6-.8z"
            fill={i <= full ? "#ff6a1a" : "#d5d9e0"}
          />
        </svg>
      ))}
    </span>
  );
}

export function RatingBadge({ value, count }: { value: number | null; count?: number }) {
  if (value === null) {
    return (
      <span className="text-sm text-muted">
        {count === undefined || count === 0
          ? "Нет оценок"
          : `Недостаточно данных (${count} ${pluralReviews(count)})`}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <span className="rounded-md bg-ink px-2 py-0.5 text-sm font-bold text-white">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-sm text-muted">{count} {pluralReviews(count)}</span>}
    </span>
  );
}

export function pluralReviews(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "отзыв";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "отзыва";
  return "отзывов";
}

export function RatingBars({ ratings }: { ratings: Ratings }) {
  return (
    <dl className="space-y-3">
      {(Object.keys(ratingLabels) as (keyof Ratings)[]).map((key) => (
        <div key={key}>
          <div className="mb-1 flex justify-between text-sm">
            <dt>{ratingLabels[key]}</dt>
            <dd className="font-semibold">{ratings[key].toFixed(1)}</dd>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div className="h-full rounded-full bg-accent" style={{ width: `${(ratings[key] / 5) * 100}%` }} />
          </div>
        </div>
      ))}
    </dl>
  );
}

export function Badge({
  children,
  tone = "gray",
}: {
  children: ReactNode;
  tone?: "gray" | "green" | "amber" | "red" | "dark";
}) {
  const tones = {
    gray: "bg-mist text-ink-3 border-line",
    green: "bg-green-50 text-green-800 border-green-200",
    amber: "bg-amber-50 text-amber-900 border-amber-200",
    red: "bg-red-50 text-red-800 border-red-200",
    dark: "bg-ink text-white border-ink",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "dark";
}) {
  const styles = {
    primary: "bg-accent text-ink hover:brightness-95",
    secondary: "border border-line bg-white text-ink hover:bg-mist",
    dark: "bg-ink text-white hover:bg-ink-2",
  };
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition ${styles[variant]}`}
    >
      {children}
    </Link>
  );
}

export function DemoNotice({ children }: { children: ReactNode }) {
  return (
    <p role="note" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      {children}
    </p>
  );
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line px-6 py-12 text-center">
      <p className="font-semibold">{title}</p>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
    </div>
  );
}

export function DataError({ resource }: { resource: string }) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-6 text-sm text-red-900">
      <p>Не удалось загрузить {resource}. Проверьте соединение и попробуйте ещё раз.</p>
      <a href="" className="mt-2 inline-block font-semibold underline underline-offset-2">Повторить загрузку</a>
    </div>
  );
}
