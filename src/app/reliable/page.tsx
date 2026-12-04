import type { Metadata } from "next";
import { ReliableList } from "@/components/cars/ReliableList";
import { Container, EmptyState, PageHeader } from "@/components/ui/ui";
import { carsWithRatingsFromDatabase } from "@/lib/server/cars";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "Надёжные автомобили",
  description: "Сравните оценки надёжности по опубликованным отзывам владельцев.",
};

export default async function ReliablePage() {
  let cars;
  try {
    cars = await carsWithRatingsFromDatabase();
  } catch {
    return (
      <>
        <PageHeader title="Надёжные автомобили" crumbs={[{ label: "Главная", href: "/" }, { label: "Надёжные автомобили" }]} />
        <Container className="py-8">
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            Не удалось загрузить каталог и опубликованные оценки. Попробуйте обновить страницу позже.
          </p>
        </Container>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Надёжные автомобили"
        subtitle="Оценки основаны на отзывах владельцев и обновляются после публикации отзыва модератором."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Надёжные автомобили" }]}
      />
      <Container className="py-8">
        {cars.length ? <ReliableList cars={cars} /> : <EmptyState title="Пока нет автомобилей в каталоге" text="Каталог появится после добавления автомобилей." />}
      </Container>
    </>
  );
}
