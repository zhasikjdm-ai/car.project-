import type { Metadata } from "next";
import { AdminSectionGate } from "@/components/admin/AdminSectionGate";
import { CarAdminForm } from "@/components/admin/CarAdminForm";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Добавить автомобиль", robots: { index: false, follow: false } };

export default function NewAdminCarPage() {
  return (
    <>
      <PageHeader title="Добавить автомобиль" subtitle="Создайте отдельную страницу поколения и заполните версии двигателя." crumbs={[{ label: "Главная", href: "/" }, { label: "Панель управления", href: "/admin" }, { label: "Автомобили", href: "/admin/cars" }, { label: "Добавить" }]} />
      <Container className="py-8"><AdminSectionGate><CarAdminForm /></AdminSectionGate></Container>
    </>
  );
}
