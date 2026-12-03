import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReviewEditGuard } from "@/components/forms/ReviewEditGuard";
import { Container, PageHeader } from "@/components/ui/ui";
import { reviewFromDatabaseById } from "@/lib/server/reviews";

export const metadata: Metadata = { title: "Редактирование отзыва" };
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { params: Promise<{ id: string }> };

export default async function EditReviewPage({ params }: Props) {
  const { id } = await params;
  const review = await reviewFromDatabaseById(id);
  if (!review) notFound();

  return (
    <>
      <PageHeader
        title="Редактирование отзыва"
        crumbs={[{ label: "Главная", href: "/" }, { label: "Профиль", href: "/profile" }, { label: "Редактирование" }]}
      />
      <Container className="max-w-3xl space-y-6 py-8">
        <ReviewEditGuard review={review} />
      </Container>
    </>
  );
}
