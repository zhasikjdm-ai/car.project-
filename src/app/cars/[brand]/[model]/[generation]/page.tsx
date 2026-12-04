import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProblemCard } from "@/components/cars/ProblemCard";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { CarImage } from "@/components/ui/CarImage";
import { CarPhotoCredit } from "@/components/ui/CarPhotoCredit";
import { Tabs } from "@/components/ui/Tabs";
import {
  Badge,
  ButtonLink,
  Container,
  DataError,
  EmptyState,
  RatingBadge,
  RatingBars,
  Stars,
  Breadcrumbs,
  pluralReviews,
} from "@/components/ui/ui";
import { carTitle, genHref, yearsLabel } from "@/lib/data";
import { MIN_RELIABILITY_REVIEWS, reliabilityScore } from "@/lib/reliability";
import { carFromDatabase } from "@/lib/server/cars";
import { reviewsFromDatabase, summaryForReviews } from "@/lib/server/reviews";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { params: Promise<{ brand: string; model: string; generation: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, model, generation } = await params;
  let car;
  try { car = await carFromDatabase(brand, model, generation); } catch { return {}; }
  return car
    ? {
        title: `${carTitle(car)} (${yearsLabel(car.gen)}): характеристики и отзывы`,
        description: car.gen.description,
      }
    : {};
}

export default async function GenerationPage({ params }: Props) {
  const { brand, model, generation } = await params;
  let car;
  try { car = await carFromDatabase(brand, model, generation); }
  catch { return <Container className="py-8"><DataError resource="страницу поколения" /></Container>; }
  if (!car) notFound();
  const { brand: b, model: m, gen: g } = car;
  const base = genHref(b.slug, m.slug, g.slug);
  let list;
  try { list = await reviewsFromDatabase(b.slug, m.slug, g.slug); }
  catch { return <Container className="py-8"><DataError resource="отзывы автомобиля" /></Container>; }
  const rating = summaryForReviews(list);
  const reliability = reliabilityScore(rating);

  const overview = (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div>
        <h2 className="text-xl font-bold">Об автомобиле</h2>
        <p className="mt-2 text-ink-3">{g.description}</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["Кузов", g.body],
            ["Годы выпуска", yearsLabel(g)],
            ["Двигателей", String(g.variants.length)],
            ["Комплектаций", String(g.trims.length)],
          ].map(([k, val]) => (
            <div key={k} className="rounded-lg bg-mist p-3">
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="mt-0.5 font-semibold">{val}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-xs text-muted">
          Источник данных: {Array.isArray(car.specs?.sources) && car.specs.sources.length
            ? (car.specs.sources as string[]).join(" · ")
            : "источник для характеристик и комплектаций не указан."}
        </p>
      </div>
      <div className="rounded-xl border border-line p-5">
        <h2 className="mb-4 font-semibold">Оценки владельцев</h2>
        {reliability !== null
          ? <RatingBars ratings={rating!.categories} />
          : <p className="text-sm text-muted">{rating?.count
              ? `Есть ${rating.count} ${pluralReviews(rating.count)}. Для рейтинга нужно не менее ${MIN_RELIABILITY_REVIEWS} опубликованных отзывов.`
              : "Пока нет опубликованных отзывов."}</p>}
      </div>
    </div>
  );

  const specs = (
    <div>
      <h2 className="mb-4 text-xl font-bold">Технические характеристики</h2>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <caption className="sr-only">Характеристики версий {carTitle(car)}</caption>
          <thead className="bg-mist">
            <tr>
              {["Двигатель", "Топливо", "Коробка", "Привод", "Расход, л/100 км", "Разгон 0–100, с", "Макс. скорость, км/ч"].map((h) => (
                <th key={h} scope="col" className="px-3 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {g.variants.map((v) => (
              <tr key={v.id} className="border-t border-line">
                <th scope="row" className="px-3 py-3 font-medium">{v.engine}</th>
                <td className="px-3 py-3">{v.fuel}</td>
                <td className="px-3 py-3">{v.transmission}</td>
                <td className="px-3 py-3">{v.drive}</td>
                <td className="px-3 py-3">{v.consumption.toFixed(1)}</td>
                <td className="px-3 py-3">{v.acceleration.toFixed(1)}</td>
                <td className="px-3 py-3">{v.maxSpeed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">Значения приблизительные. Неизвестные параметры не заполняются.</p>
    </div>
  );

  const trims = (
    <div>
      <h2 className="mb-4 text-xl font-bold">Комплектации</h2>
      <div className="grid gap-5 md:grid-cols-2">
        {g.trims.map((t) => (
          <article key={t.name} className="rounded-xl border border-line p-5">
            <h3 className="text-lg font-semibold">{t.name}</h3>
            <p className="mt-1 text-sm text-muted">{t.summary}</p>
            {[
              ["Оснащение", t.features],
              ["Безопасность", t.safety],
              ["Опции", t.options],
            ].map(([title, items]) => (
              <div key={title as string} className="mt-4">
                <h4 className="text-sm font-semibold">{title as string}</h4>
                <ul className="mt-1.5 space-y-1 text-sm text-ink-3">
                  {(items as string[]).map((it) => (
                    <li key={it} className="flex gap-2">
                      <span aria-hidden="true" className="text-accent-dark">•</span>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </article>
        ))}
      </div>
    </div>
  );

  const problems = (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-xl font-bold">Болячки и неисправности</h2>
        <Link href={`${base}/problems`} className="text-sm font-semibold text-accent-dark hover:underline">
          Отдельная страница →
        </Link>
      </div>
      <p className="mb-4 rounded-lg bg-mist p-3 text-sm text-muted">
        Справочная информация: неисправность может не возникнуть у конкретного автомобиля. Стоимость ремонта ориентировочная.
      </p>
      <div className="space-y-4">
        {g.problems.map((p) => (
          <ProblemCard key={p.id} problem={p} />
        ))}
      </div>
    </div>
  );

  const reviewsTab = (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-xl font-bold">Отзывы владельцев</h2>
        <div className="flex gap-4 text-sm font-semibold">
          <Link href={`${base}/reviews`} className="text-accent-dark hover:underline">
            Все отзывы →
          </Link>
          <Link href="/reviews/new" className="text-accent-dark hover:underline">
            Написать отзыв
          </Link>
        </div>
      </div>
      {list.length ? (
        <div className="space-y-4">
          {list.slice(0, 3).map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      ) : (
        <EmptyState title="Отзывов пока нет" text="Станьте первым, кто поделится опытом." />
      )}
    </div>
  );

  return (
    <>
      <section className="bg-ink text-white">
        <Container className="py-8">
          <Breadcrumbs
            dark
            items={[
              { label: "Главная", href: "/" },
              { label: "Каталог", href: "/cars" },
              { label: b.name, href: `/cars/${b.slug}` },
              { label: m.name, href: `/cars/${b.slug}/${m.slug}` },
              { label: g.name },
            ]}
          />
          <div className="mt-6 grid items-center gap-6 md:grid-cols-[1fr_22rem]">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {b.name} {m.name} <span className="text-white/60">{g.name}</span>
              </h1>
              <ul className="mt-3 flex flex-wrap gap-2">
                <li><Badge tone="dark">{yearsLabel(g)}</Badge></li>
                <li><Badge tone="dark">{g.body}</Badge></li>
                <li><Badge tone="dark">{b.country}</Badge></li>
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {reliability !== null ? (
                  <>
                    <span className="text-sm text-white/75">Надёжность</span>
                    <Stars value={reliability} />
                    <span className="text-lg font-bold">{reliability.toFixed(1)}</span>
                    <span className="text-sm text-white/70">
                      {rating!.count} {pluralReviews(rating!.count)}
                    </span>
                  </>
                ) : (
                  <span className="text-white/70">
                    <span className="mr-2 text-sm">Надёжность</span><RatingBadge value={null} count={rating?.count ?? 0} />
                  </span>
                )}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href="/reviews/new">Написать отзыв</ButtonLink>
                <ButtonLink href="/compare" variant="secondary">
                  Сравнить
                </ButtonLink>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-white/10">
              <div className="aspect-[16/9]">
                <CarImage body={g.body} hue={b.hue} imageKey={`${b.slug}/${m.slug}/${g.slug}`} imageUrl={car.imageUrl} />
              </div>
              <CarPhotoCredit imageKey={`${b.slug}/${m.slug}/${g.slug}`} imageUrl={car.imageUrl} />
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-8">
        <Tabs
          idPrefix="gen"
          tabs={[
            { id: "overview", label: "Обзор", content: overview },
            { id: "specs", label: "Характеристики", content: specs },
            { id: "trims", label: "Комплектации", content: trims },
            { id: "problems", label: "Болячки", content: problems },
            { id: "reviews", label: `Отзывы (${list.length})`, content: reviewsTab },
          ]}
        />
      </Container>
    </>
  );
}
