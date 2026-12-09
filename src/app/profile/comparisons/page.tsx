import type { Metadata } from "next";
import { MyComparisonsView } from "@/components/profile/MyComparisonsView";
import { ProfileNav } from "@/components/profile/ProfileNav";
import { Container, DataError, PageHeader } from "@/components/ui/ui";
import { carsWithRatingsFromDatabase } from "@/lib/server/cars";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Сохранённые сравнения", robots: { index: false, follow: false } };

export default async function ProfileComparisonsPage() {
  let cars;
  try {
    cars = await carsWithRatingsFromDatabase();
  } catch {
    return <><PageHeader title="Сохранённые сравнения" crumbs={[{ label: "Главная", href: "/" }, { label: "Профиль", href: "/profile" }, { label: "Сравнения" }]} /><Container className="py-8"><DataError resource="каталог автомобилей" /></Container></>;
  }

  return (
    <>
      <PageHeader title="Сохранённые сравнения" subtitle="Открывайте ранее собранные наборы автомобилей или удаляйте устаревшие." crumbs={[{ label: "Главная", href: "/" }, { label: "Профиль", href: "/profile" }, { label: "Сравнения" }]} />
      <Container className="py-8">
        <ProfileNav active="comparisons" />
        <MyComparisonsView cars={cars} />
      </Container>
    </>
  );
}
