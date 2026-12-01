import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "@/components/cars/Catalog";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = {
  title: "Каталог автомобилей",
  description: "Поиск по марке, модели и поколению, фильтры по году, кузову, двигателю, коробке и приводу.",
};

export default function CarsPage() {
  return (
    <>
      <PageHeader
        title="Каталог автомобилей"
        subtitle="Найдите модель и изучите характеристики, комплектации, неисправности и отзывы владельцев."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Каталог" }]}
      />
      <Container className="py-8">
        <Suspense fallback={<p className="text-muted">Загрузка каталога…</p>}>
          <Catalog />
        </Suspense>
      </Container>
    </>
  );
}
