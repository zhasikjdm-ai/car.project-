import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/ProfileView";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Профиль" };

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Профиль" crumbs={[{ label: "Главная", href: "/" }, { label: "Профиль" }]} />
      <Container className="py-8">
        <ProfileView />
      </Container>
    </>
  );
}
