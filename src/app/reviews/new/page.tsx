import type { Metadata } from "next";
import { ReviewForm } from "@/components/forms/ReviewForm";
import { RequireRole } from "@/components/auth/RequireRole";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Написать отзыв" };

type Props = { searchParams: Promise<{ car?: string }> };

export default async function NewReviewPage({ searchParams }: Props) {
  const { car } = await searchParams;
  return (
    <>
      <PageHeader
        title="Написать отзыв"
        subtitle="Расскажите об опыте владения: это поможет другим выбрать автомобиль."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Новый отзыв" }]}
      />
      <Container className="max-w-3xl space-y-6 py-8">
        <RequireRole>
          <ReviewForm mode="new" defaultCar={car} />
        </RequireRole>
      </Container>
    </>
  );
}
