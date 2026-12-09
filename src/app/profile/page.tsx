import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/ProfileView";
import { ProfileNav } from "@/components/profile/ProfileNav";
import { Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Данные профиля" };

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Данные профиля" subtitle="Управляйте именем и контактной почтой аккаунта." crumbs={[{ label: "Главная", href: "/" }, { label: "Профиль" }, { label: "Данные" }]} />
      <Container className="py-8">
        <ProfileNav active="settings" />
        <ProfileView />
      </Container>
    </>
  );
}
