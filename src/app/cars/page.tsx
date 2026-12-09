import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "@/components/cars/Catalog";
import { Container, DataError, PageHeader } from "@/components/ui/ui";
import { carsWithRatingsFromDatabase } from "@/lib/server/cars";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "Каталог автомобилей",
  description: "Поиск и фильтры по году, кузову, объёму и топливу двигателя, коробке, приводу и разгону до 100 км/ч.",
};

export default async function CarsPage() {
  let cars;
  try {
    cars = await carsWithRatingsFromDatabase();
  } catch {
    return <><PageHeader title="Каталог автомобилей" crumbs={[{ label: "Главная", href: "/" }, { label: "Каталог" }]} /><Container className="py-8"><DataError resource="каталог автомобилей" /></Container></>;
  }
  return (
    <>
      <PageHeader
        title="Каталог автомобилей"
        subtitle="Найдите модель и изучите характеристики, комплектации, неисправности и отзывы владельцев."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Каталог" }]}
      />
      <Container className="py-8">
        <Suspense fallback={<p className="text-muted">Загрузка каталога…</p>}>
          <Catalog cars={cars} />
        </Suspense>
      </Container>
    </>
  );
}
