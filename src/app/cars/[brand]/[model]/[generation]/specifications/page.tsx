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
    return car ? { title: `Характеристики ${carTitle(car)}` } : {};
  } catch {
    return {};
  }
}

export default async function SpecificationsPage({ params }: Props) {
  const { brand, model, generation } = await params;
  let car;
  try {
    car = await carFromDatabase(brand, model, generation);
  } catch {
    return <Container className="py-8"><DataError resource="характеристики автомобиля" /></Container>;
  }
  if (!car) notFound();
  const base = genHref(brand, model, generation);

  return (
    <>
      <PageHeader
        title={`Характеристики ${carTitle(car)}`}
        subtitle="Сравните версии по двигателю, коробке, расходу, разгону и максимальной скорости."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Каталог", href: "/cars" }, { label: carTitle(car), href: base }, { label: "Характеристики" }]}
      />
      <Container className="py-8">
        <GenerationNav base={base} active="specifications" />
        {car.gen.variants.length ? (
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
              <caption className="sr-only">Характеристики версий {carTitle(car)}</caption>
              <thead className="bg-mist">
                <tr>
                  {["Версия", "Объём, л", "Мощность, л.с.", "Топливо", "Коробка", "Привод", "Расход, л/100 км", "Разгон 0–100, с", "Макс. скорость, км/ч"].map((heading) => (
                    <th key={heading} scope="col" className="px-3 py-3 font-semibold">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {car.gen.variants.map((variant) => (
                  <tr key={variant.id} className="border-t border-line">
                    <th scope="row" className="px-3 py-3 font-medium">{variant.engine}</th>
                    <td className="px-3 py-3">{variant.volume.toFixed(1)}</td>
                    <td className="px-3 py-3">{variant.power}</td>
                    <td className="px-3 py-3">{variant.fuel}</td>
                    <td className="px-3 py-3">{variant.transmission}</td>
                    <td className="px-3 py-3">{variant.drive}</td>
                    <td className="px-3 py-3">{variant.consumption.toFixed(1)}</td>
                    <td className="px-3 py-3">{variant.acceleration.toFixed(1)}</td>
                    <td className="px-3 py-3">{variant.maxSpeed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Характеристики пока не добавлены" text="Данные появятся, когда администратор добавит версии автомобиля." />
        )}
        <p className="mt-3 text-xs text-muted">Значения загрузились из каталога автомобилей в базе данных.</p>
      </Container>
    </>
  );
}
