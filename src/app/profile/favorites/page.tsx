import type { Metadata } from "next";
import { FavoritesView } from "@/components/profile/FavoritesView";
import { ProfileNav } from "@/components/profile/ProfileNav";
import { Container, DataError, PageHeader } from "@/components/ui/ui";
import { carsWithRatingsFromDatabase } from "@/lib/server/cars";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Избранное", robots: { index: false, follow: false } };

export default async function FavoritesPage() {
  let cars;
  try {
    cars = await carsWithRatingsFromDatabase();
  } catch {
    return <><PageHeader title="Избранное" crumbs={[{ label: "Главная", href: "/" }, { label: "Профиль", href: "/profile" }, { label: "Избранное" }]} /><Container className="py-8"><DataError resource="каталог автомобилей" /></Container></>;
  }

  return (
    <>
      <PageHeader title="Избранное" subtitle="Сохранённые автомобили для вашего следующего сравнения." crumbs={[{ label: "Главная", href: "/" }, { label: "Профиль", href: "/profile" }, { label: "Избранное" }]} />
      <Container className="py-8">
        <ProfileNav active="favorites" />
        <FavoritesView cars={cars} />
      </Container>
    </>
  );
}
