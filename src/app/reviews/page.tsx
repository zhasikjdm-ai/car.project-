import type { Metadata } from "next";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ButtonLink, Container, DataError, EmptyState, PageHeader } from "@/components/ui/ui";
import { publishedReviewsFromDatabase } from "@/lib/server/reviews";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Отзывы владельцев автомобилей" };

export default async function ReviewsIndexPage() {
  let reviews;
  try {
    reviews = await publishedReviewsFromDatabase();
  } catch {
    return <><PageHeader title="Отзывы владельцев" crumbs={[{ label: "Главная", href: "/" }, { label: "Отзывы" }]} /><Container className="py-8"><DataError resource="отзывы владельцев" /></Container></>;
  }

  return (
    <>
      <PageHeader
        title="Отзывы владельцев"
        subtitle="Читайте опыт владельцев и переходите со страницы отзыва к характеристикам автомобиля."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Отзывы" }]}
      >
        <ButtonLink href="/reviews/new">Написать отзыв</ButtonLink>
      </PageHeader>
      <Container className="py-8">
        <p className="mb-4 text-sm font-medium text-muted">Опубликовано отзывов: {reviews.length}</p>
        {reviews.length ? (
          <ul className="grid gap-5 lg:grid-cols-2">
            {reviews.map((review) => <li key={review.id}><ReviewCard review={review} /></li>)}
          </ul>
        ) : (
          <EmptyState title="Опубликованных отзывов пока нет" text="Станьте первым, кто поделится своим опытом." />
        )}
      </Container>
    </>
  );
}
