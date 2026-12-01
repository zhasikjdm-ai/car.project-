import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/AdminGate";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Панель управления", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <>
      <PageHeader
        title="Панель управления"
        subtitle="Модерация отзывов и жалоб, справочник автомобилей, пользователи и роли."
        crumbs={[{ label: "Главная", href: "/" }, { label: "Администрирование" }]}
      />
      <Container className="py-8">
        <AdminGate />
      </Container>
    </>
  );
}
