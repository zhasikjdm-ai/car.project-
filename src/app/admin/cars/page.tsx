import type { Metadata } from "next";
import { CarsAdminSection } from "@/components/admin/CarsAdminSection";
import { AdminSectionGate } from "@/components/admin/AdminSectionGate";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Справочник автомобилей", robots: { index: false, follow: false } };

export default function AdminCarsPage() {
  return (
    <>
      <PageHeader title="Справочник автомобилей" subtitle="Управляйте карточками и характеристиками, которые отображаются в каталоге." crumbs={[{ label: "Главная", href: "/" }, { label: "Панель управления", href: "/admin" }, { label: "Автомобили" }]} />
      <Container className="py-8"><AdminSectionGate><CarsAdminSection /></AdminSectionGate></Container>
    </>
  );
}
