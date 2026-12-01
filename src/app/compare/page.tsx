import type { Metadata } from "next";
import { Compare } from "@/components/cars/Compare";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = {
  title: "Сравнение автомобилей",
  description: "Сравните характеристики и оценки владельцев нескольких автомобилей в одной таблице.",
};

export default function ComparePage() {
  return (
    <>
      <PageHeader
        title="Сравнение автомобилей"
        subtitle="Выберите от двух до трёх автомобилей и сравните их характеристики и оценки."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Сравнение" }]}
      />
      <Container className="py-8">
        <Compare />
      </Container>
    </>
  );
}
