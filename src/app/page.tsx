import Link from "next/link";
import { CarCard } from "@/components/cars/CarCard";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ButtonLink, Container, DataError } from "@/components/ui/ui";
import { catalogFromDatabase, carsWithRatingsFromDatabase } from "@/lib/server/cars";
import { latestReviewsFromDatabase } from "@/lib/server/reviews";
import { reliabilityScore } from "@/lib/reliability";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const sections = [
  { title: "Характеристики", text: "Двигатели, мощность, расход, разгон и привод по каждому поколению.", icon: "M4 18h16M7 14l3-4 3 3 4-6" },
  { title: "Комплектации", text: "Оснащение, системы безопасности и доступные опции по версиям.", icon: "M5 7h14M5 12h14M5 17h9" },
  { title: "Болячки", text: "Типичные неисправности: симптомы, причины, пробег и стоимость ремонта.", icon: "M12 8v5M12 16h.01M4 20h16L12 4z" },
  { title: "Отзывы", text: "Реальный опыт владельцев с оценками и расходами на обслуживание.", icon: "M5 5h14v10H9l-4 4z" },
];

export default async function Home() {
  let cars;
  let brands;
  let latest;
  try {
    [cars, brands] = await Promise.all([carsWithRatingsFromDatabase(), catalogFromDatabase()]);
    latest = await latestReviewsFromDatabase(3);
  } catch {
    return <Container className="py-12"><h1 className="text-3xl font-bold">CarReview</h1><p className="mt-3 text-muted">Отзывы и сведения об автомобилях.</p><div className="mt-6"><DataError resource="каталог и отзывы" /></div></Container>;
  }
  const popular = cars
    .map((c) => ({ c, r: c.rating }))
    .sort((a, b) => (b.r?.count ?? 0) - (a.r?.count ?? 0) || (reliabilityScore(b.r) ?? -1) - (reliabilityScore(a.r) ?? -1))
    .slice(0, 4)
    .map((x) => x.c);

  return (
    <>
      <section className="bg-ink text-white">
        <Container className="py-14 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Автомобильный сервис</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Узнайте об автомобиле всё — до покупки
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/75">
            Технические характеристики, комплектации, распространённые неисправности и честные отзывы владельцев.
          </p>

          <form action="/cars" role="search" className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <label htmlFor="hero-search" className="sr-only">
              Поиск автомобиля
            </label>
            <input
              id="hero-search"
              name="q"
              type="search"
              placeholder="Например: Camry, Tiguan, Rio"
              className="min-w-0 flex-1 rounded-lg bg-white px-4 py-3 text-ink placeholder:text-muted"
            />
            <button type="submit" className="rounded-lg bg-accent px-6 py-3 font-semibold text-ink hover:brightness-95">
              Найти
            </button>
          </form>

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Популярные марки">
            {brands.map((b) => (
              <li key={b.slug}>
                <Link
                  href={`/cars/${b.slug}`}
                  className="inline-block rounded-full border border-white/20 px-3.5 py-1.5 text-sm text-white/85 hover:bg-white/10"
                >
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="py-12">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((s) => (
            <li key={s.title} className="rounded-xl border border-line p-5">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent/15 text-accent-dark" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={s.icon} />
                </svg>
              </span>
              <h2 className="mt-3 font-semibold">{s.title}</h2>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ul>
      </Container>

      <Container className="py-4">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight">Популярные модели</h2>
          <Link href="/cars" className="text-sm font-semibold text-accent-dark hover:underline">
            Весь каталог →
          </Link>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((c) => (
            <li key={`${c.brand.slug}/${c.model.slug}/${c.gen.slug}`}>
              <CarCard car={c} />
            </li>
          ))}
        </ul>
      </Container>

      <Container className="py-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight">Последние отзывы</h2>
          <div className="flex flex-wrap gap-4">
            <Link href="/reviews" className="text-sm font-semibold text-accent-dark hover:underline">Все отзывы →</Link>
            <Link href="/reviews/new" className="text-sm font-semibold text-accent-dark hover:underline">Написать отзыв →</Link>
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {latest.map((r) => (
            <ReviewCard key={r.id} review={r} showCar />
          ))}
        </div>
      </Container>

      <Container>
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-ink p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold">Вы владеете автомобилем?</h2>
            <p className="mt-1 text-white/75">Поделитесь опытом — это поможет другим сделать правильный выбор.</p>
          </div>
          <ButtonLink href="/reviews/new">Оставить отзыв</ButtonLink>
        </div>
      </Container>
    </>
  );
}
