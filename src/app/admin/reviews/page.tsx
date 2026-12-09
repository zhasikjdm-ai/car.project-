import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/AdminGate";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Модерация отзывов", robots: { index: false, follow: false } };

export default function AdminReviewsPage() {
  return (
    <>
      <PageHeader title="Модерация отзывов" subtitle="Проверяйте отзывы и управляйте их публикацией." crumbs={[{ label: "Главная", href: "/" }, { label: "Панель управления", href: "/admin" }, { label: "Отзывы" }]} />
      <Container className="py-8"><AdminGate section="reviews" /></Container>
    </>
  );
}
