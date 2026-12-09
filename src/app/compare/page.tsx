import type { Metadata } from "next";
import { Compare } from "@/components/cars/Compare";
import { carsWithRatingsFromDatabase } from "@/lib/server/cars";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { Container, DataError, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = {
  title: "Сравнение автомобилей",
  description: "Сравните характеристики и оценки владельцев нескольких автомобилей в одной таблице.",
};

type Props = { searchParams: Promise<{ set?: string | string[] }> };

export default async function ComparePage({ searchParams }: Props) {
  const { set } = await searchParams;
  const initialSavedId = Array.isArray(set) ? set[0] : set;
  let cars;
  try {
    cars = await carsWithRatingsFromDatabase();
  } catch {
    return <><PageHeader title="Сравнение автомобилей" crumbs={[{ label: "Главная", href: "/" }, { label: "Сравнение" }]} /><Container className="py-8"><DataError resource="список автомобилей" /></Container></>;
  }
  return (
    <>
      <PageHeader
        title="Сравнение автомобилей"
        subtitle="Выберите от двух до трёх автомобилей и сравните их характеристики и оценки."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Сравнение" }]}
      />
      <Container className="py-8">
        <Compare cars={cars} initialSavedId={initialSavedId} />
      </Container>
    </>
  );
}
