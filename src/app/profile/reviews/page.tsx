import type { Metadata } from "next";
import { MyReviewsView } from "@/components/profile/MyReviewsView";
import { ProfileNav } from "@/components/profile/ProfileNav";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Мои отзывы", robots: { index: false, follow: false } };

export default function MyReviewsPage() {
  return (
    <>
      <PageHeader title="Мои отзывы" subtitle="Следите за статусом отзывов и редактируйте отправленные материалы." crumbs={[{ label: "Главная", href: "/" }, { label: "Профиль", href: "/profile" }, { label: "Мои отзывы" }]} />
      <Container className="py-8">
        <ProfileNav active="reviews" />
        <MyReviewsView />
      </Container>
    </>
  );
}
