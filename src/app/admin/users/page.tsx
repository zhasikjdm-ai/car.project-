import type { Metadata } from "next";
import { UsersAdminSection } from "@/components/admin/UsersAdminSection";
import { AdminSectionGate } from "@/components/admin/AdminSectionGate";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Пользователи и роли", robots: { index: false, follow: false } };

export default function AdminUsersPage() {
  return (
    <>
      <PageHeader title="Пользователи и роли" subtitle="Просматривайте активность и выдавайте роли модератора или администратора." crumbs={[{ label: "Главная", href: "/" }, { label: "Панель управления", href: "/admin" }, { label: "Пользователи" }]} />
      <Container className="py-8"><AdminSectionGate><UsersAdminSection /></AdminSectionGate></Container>
    </>
  );
}
