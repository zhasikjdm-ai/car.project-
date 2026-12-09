import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/AdminGate";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Жалобы", robots: { index: false, follow: false } };

export default function AdminReportsPage() {
  return (
    <>
      <PageHeader title="Жалобы" subtitle="Разбирайте обращения пользователей по опубликованным отзывам." crumbs={[{ label: "Главная", href: "/" }, { label: "Панель управления", href: "/admin" }, { label: "Жалобы" }]} />
      <Container className="py-8"><AdminGate section="reports" /></Container>
    </>
  );
}
