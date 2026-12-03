import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CarCard } from "@/components/cars/CarCard";
import { Container, PageHeader } from "@/components/ui/ui";
import { brandFromDatabase } from "@/lib/server/cars";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { params: Promise<{ brand: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand } = await params;
  const b = await brandFromDatabase(brand);
  return b ? { title: `${b.name}: модели и отзывы`, description: b.description } : {};
}

export default async function BrandPage({ params }: Props) {
  const { brand } = await params;
  const b = await brandFromDatabase(brand);
  if (!b) notFound();

  return (
    <>
      <PageHeader
        title={b.name}
        subtitle={`${b.country}. ${b.description}`}
        crumbs={[{ label: "Главная", href: "/" }, { label: "Каталог", href: "/cars" }, { label: b.name }]}
      />
      <Container className="py-8">
        {b.models.map((m) => (
          <section key={m.slug} className="mb-10" aria-labelledby={`m-${m.slug}`}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 id={`m-${m.slug}`} className="text-xl font-bold">
                  <Link href={`/cars/${b.slug}/${m.slug}`} className="hover:underline">
                    {b.name} {m.name}
                  </Link>
                </h2>
                <p className="text-sm text-muted">{m.description}</p>
              </div>
              <Link href={`/cars/${b.slug}/${m.slug}`} className="text-sm font-semibold text-accent-dark hover:underline">
                О модели →
              </Link>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {m.generations.map((g) => (
                <li key={g.slug}>
                  <CarCard car={{ brand: b, model: m, gen: g }} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
