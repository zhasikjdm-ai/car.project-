import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GenerationNav } from "@/components/cars/GenerationNav";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ButtonLink, Container, DataError, EmptyState, PageHeader, RatingBars, Stars, pluralReviews } from "@/components/ui/ui";
import { carTitle, genHref } from "@/lib/data";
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
  return car ? { title: `Отзывы владельцев ${carTitle(car)}` } : {};
}

export default async function ReviewsPage({ params }: Props) {
  const { brand, model, generation } = await params;
  let car;
  try { car = await carFromDatabase(brand, model, generation); }
  catch { return <Container className="py-8"><DataError resource="отзывы автомобиля" /></Container>; }
  if (!car) notFound();
  const base = genHref(brand, model, generation);
  let list;
  try { list = await reviewsFromDatabase(brand, model, generation); }
  catch { return <Container className="py-8"><DataError resource="отзывы автомобиля" /></Container>; }
  const rating = summaryForReviews(list);
  const reliability = reliabilityScore(rating);

  return (
    <>
      <PageHeader
        title={`Отзывы владельцев ${carTitle(car)}`}
        crumbs={[
          { label: "Главная", href: "/" },
          { label: "Каталог", href: "/cars" },
          { label: car.brand.name, href: `/cars/${brand}` },
          { label: car.model.name, href: `/cars/${brand}/${model}` },
          { label: car.gen.name, href: base },
          { label: "Отзывы" },
        ]}
      >
        <ButtonLink href={`/reviews/new?car=${brand}/${model}/${generation}`}>Написать отзыв</ButtonLink>
      </PageHeader>
      <Container className="py-8">
        <GenerationNav base={base} active="reviews" />
        <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Список отзывов" className="space-y-4">
          {list.length ? (
            list.map((r) => <ReviewCard key={r.id} review={r} />)
          ) : (
            <EmptyState title="Отзывов пока нет" text="Станьте первым, кто поделится опытом владения." />
          )}
        </section>
        <aside className="h-fit rounded-xl border border-line p-5 lg:sticky lg:top-20">
          <h2 className="font-semibold">Средняя оценка надёжности</h2>
          {reliability !== null ? (
            <>
              <div className="mt-2 flex items-center gap-2">
                <Stars value={reliability} />
                <span className="font-bold">{reliability.toFixed(1)}</span>
                <span className="text-sm text-muted">
                  {rating!.count} {pluralReviews(rating!.count)}
                </span>
              </div>
              <div className="mt-4">
                <RatingBars ratings={rating!.categories} />
              </div>
              <p className="mt-4 text-xs text-muted">Рассчитывается по опубликованным отзывам.</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">
              {rating?.count
                ? `Опубликовано ${rating.count} ${pluralReviews(rating.count)}. Рейтинг появится после ${MIN_RELIABILITY_REVIEWS} отзывов.`
                : "Нет опубликованных отзывов."}
            </p>
          )}
        </aside>
        </div>
      </Container>
    </>
  );
}
