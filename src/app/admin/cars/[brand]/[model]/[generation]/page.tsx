import type { Metadata } from "next";
import { AdminSectionGate } from "@/components/admin/AdminSectionGate";
import { CarAdminForm } from "@/components/admin/CarAdminForm";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Редактировать автомобиль", robots: { index: false, follow: false } };

type Props = { params: Promise<{ brand: string; model: string; generation: string }> };

export default async function EditAdminCarPage({ params }: Props) {
  const { brand, model, generation } = await params;
  const carId = `${brand}/${model}/${generation}`;
  return (
    <>
      <PageHeader title="Редактировать автомобиль" subtitle={`${brand} / ${model} / ${generation}`} crumbs={[{ label: "Главная", href: "/" }, { label: "Панель управления", href: "/admin" }, { label: "Автомобили", href: "/admin/cars" }, { label: "Редактирование" }]} />
      <Container className="py-8"><AdminSectionGate><CarAdminForm carId={carId} /></AdminSectionGate></Container>
    </>
  );
}
