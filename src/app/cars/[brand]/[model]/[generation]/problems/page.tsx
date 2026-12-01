import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProblemCard } from "@/components/cars/ProblemCard";
import { ButtonLink, Container, DemoNotice, PageHeader } from "@/components/ui/ui";
import { allCars, carTitle, genHref, getCar } from "@/lib/data";

type Props = { params: Promise<{ brand: string; model: string; generation: string }> };

export function generateStaticParams() {
  return allCars().map((c) => ({ brand: c.brand.slug, model: c.model.slug, generation: c.gen.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, model, generation } = await params;
  const car = getCar(brand, model, generation);
  return car ? { title: `Болячки и неисправности ${carTitle(car)}` } : {};
}

export default async function ProblemsPage({ params }: Props) {
  const { brand, model, generation } = await params;
  const car = getCar(brand, model, generation);
  if (!car) notFound();
  const base = genHref(brand, model, generation);

  return (
    <>
      <PageHeader
        title={`Болячки и неисправности ${carTitle(car)}`}
        subtitle="Распространённые проблемы, их симптомы, возможные причины, характерный пробег и ориентировочная стоимость ремонта."
        crumbs={[
          { label: "Главная", href: "/" },
          { label: "Каталог", href: "/cars" },
          { label: car.brand.name, href: `/cars/${brand}` },
          { label: car.model.name, href: `/cars/${brand}/${model}` },
          { label: car.gen.name, href: base },
          { label: "Болячки" },
        ]}
      >
        <ButtonLink href={`${base}/reviews`} variant="secondary">
          Отзывы владельцев
        </ButtonLink>
      </PageHeader>
      <Container className="space-y-4 py-8">
        <DemoNotice>
          Справочная информация, а не гарантия: проблема может не возникнуть у конкретного автомобиля. Сейчас данные демонстрационные.
        </DemoNotice>
        {car.gen.problems.map((p) => (
          <ProblemCard key={p.id} problem={p} />
        ))}
      </Container>
    </>
  );
}
