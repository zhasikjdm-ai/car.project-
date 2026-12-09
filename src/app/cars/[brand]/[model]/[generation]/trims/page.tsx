import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GenerationNav } from "@/components/cars/GenerationNav";
import { Container, DataError, EmptyState, PageHeader } from "@/components/ui/ui";
import { carTitle, genHref } from "@/lib/data";
import { carFromDatabase } from "@/lib/server/cars";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { params: Promise<{ brand: string; model: string; generation: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, model, generation } = await params;
  try {
    const car = await carFromDatabase(brand, model, generation);
    return car ? { title: `Комплектации ${carTitle(car)}` } : {};
  } catch {
    return {};
  }
}

export default async function TrimsPage({ params }: Props) {
  const { brand, model, generation } = await params;
  let car;
  try {
    car = await carFromDatabase(brand, model, generation);
  } catch {
    return <Container className="py-8"><DataError resource="комплектации автомобиля" /></Container>;
  }
  if (!car) notFound();
  const base = genHref(brand, model, generation);

  return (
    <>
      <PageHeader
        title={`Комплектации ${carTitle(car)}`}
        subtitle="Оснащение, системы безопасности и доступные опции каждой версии."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Каталог", href: "/cars" }, { label: carTitle(car), href: base }, { label: "Комплектации" }]}
      />
      <Container className="py-8">
        <GenerationNav base={base} active="trims" />
        {car.gen.trims.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {car.gen.trims.map((trim) => (
              <article key={trim.name} className="rounded-xl border border-line p-5">
                <h2 className="text-lg font-semibold">{trim.name}</h2>
                <p className="mt-1 text-sm text-muted">{trim.summary}</p>
                {[["Оснащение", trim.features], ["Безопасность", trim.safety], ["Опции", trim.options]].map(([title, values]) => (
                  <div key={title as string} className="mt-4">
                    <h3 className="text-sm font-semibold">{title as string}</h3>
                    <ul className="mt-1.5 space-y-1 text-sm text-ink-3">
                      {(values as string[]).map((value) => <li key={value} className="flex gap-2"><span aria-hidden="true" className="text-accent-dark">•</span>{value}</li>)}
                    </ul>
                  </div>
                ))}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Комплектации пока не добавлены" text="Данные появятся, когда администратор добавит комплектации." />
        )}
      </Container>
    </>
  );
}
