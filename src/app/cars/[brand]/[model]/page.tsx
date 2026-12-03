import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarCard } from "@/components/cars/CarCard";
import { ButtonLink, Container, PageHeader } from "@/components/ui/ui";
import { modelFromDatabase } from "@/lib/server/cars";
import { yearsLabel } from "@/lib/data";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { params: Promise<{ brand: string; model: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, model } = await params;
  const bm = await modelFromDatabase(brand, model);
  return bm
    ? { title: `${bm.brand.name} ${bm.model.name}: поколения и отзывы`, description: bm.model.description }
    : {};
}

export default async function ModelPage({ params }: Props) {
  const { brand, model } = await params;
  const bm = await modelFromDatabase(brand, model);
  if (!bm) notFound();
  const { brand: b, model: m } = bm;

  return (
    <>
      <PageHeader
        title={`${b.name} ${m.name}`}
        subtitle={m.description}
        crumbs={[
          { label: "Главная", href: "/" },
          { label: "Каталог", href: "/cars" },
          { label: b.name, href: `/cars/${b.slug}` },
          { label: m.name },
        ]}
      >
        <ButtonLink href="/reviews/new">Написать отзыв</ButtonLink>
      </PageHeader>
      <Container className="py-8">
        <h2 className="mb-1 text-xl font-bold">Поколения</h2>
        <p className="mb-5 text-sm text-muted">
          Выберите поколение, чтобы увидеть характеристики, комплектации, неисправности и отзывы.
          Годы производства: {m.generations.map((g) => `${g.name} — ${yearsLabel(g)}`).join("; ")}.
        </p>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {m.generations.map((g) => (
            <li key={g.slug}>
              <CarCard car={{ brand: b, model: m, gen: g }} />
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
