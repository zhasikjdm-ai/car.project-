import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProblemCard } from "@/components/cars/ProblemCard";
import { GenerationNav } from "@/components/cars/GenerationNav";
import { ButtonLink, Container, DataError, DemoNotice, PageHeader } from "@/components/ui/ui";
import { carTitle, genHref } from "@/lib/data";
import { carFromDatabase } from "@/lib/server/cars";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { params: Promise<{ brand: string; model: string; generation: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, model, generation } = await params;
  let car;
  try { car = await carFromDatabase(brand, model, generation); } catch { return {}; }
  return car ? { title: `Болячки и неисправности ${carTitle(car)}` } : {};
}

export default async function ProblemsPage({ params }: Props) {
  const { brand, model, generation } = await params;
  let car;
  try { car = await carFromDatabase(brand, model, generation); }
  catch { return <Container className="py-8"><DataError resource="список неисправностей" /></Container>; }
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
      <Container className="py-8">
        <GenerationNav base={base} active="problems" />
        <div className="space-y-4">
          <DemoNotice>
            Справочная информация: неисправность не обязательно возникнет у конкретного автомобиля, а указанная стоимость ремонта — ориентир.
          </DemoNotice>
          {car.gen.problems.map((p) => <ProblemCard key={p.id} problem={p} />)}
        </div>
      </Container>
    </>
  );
}
