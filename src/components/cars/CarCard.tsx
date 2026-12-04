import Link from "next/link";
import { CarImage } from "@/components/ui/CarImage";
import { CarPhotoCredit } from "@/components/ui/CarPhotoCredit";
import { RatingBadge } from "@/components/ui/ui";
import { bestVariant, genHref, yearsLabel, type CarEntry } from "@/lib/data";
import { reliabilityScore } from "@/lib/reliability";

export function CarCard({ car }: { car: CarEntry }) {
  const { brand, model, gen } = car;
  const rating = car.rating ?? null;
  const score = reliabilityScore(rating);
  const top = bestVariant(gen);
  return (
    <article className="group overflow-hidden rounded-xl border border-line bg-white transition hover:shadow-lg">
      <Link href={genHref(brand.slug, model.slug, gen.slug)} className="block">
        <div className="aspect-[16/9] overflow-hidden">
          <CarImage body={gen.body} hue={brand.hue} imageKey={`${brand.slug}/${model.slug}/${gen.slug}`} imageUrl={car.imageUrl} className="transition duration-300 group-hover:scale-105" />
        </div>
      </Link>
      <CarPhotoCredit imageKey={`${brand.slug}/${model.slug}/${gen.slug}`} imageUrl={car.imageUrl} />
      <Link href={genHref(brand.slug, model.slug, gen.slug)} className="block">
        <div className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{brand.name}</p>
          <h3 className="mt-0.5 text-lg font-semibold leading-tight">
            {model.name} <span className="font-normal text-muted">{gen.name}</span>
          </h3>
          <p className="mt-1 text-sm text-muted">
            {yearsLabel(gen)} · {gen.body}
          </p>
          <p className="mt-2 text-sm text-ink-3">
            {top ? `до ${top.power} л.с. · ${top.transmission} · ${top.drive.toLowerCase()} привод` : "Характеристики пока не заполнены"}
          </p>
          <div className="mt-3 border-t border-line pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted">Надёжность</span>
              <RatingBadge value={score} count={rating?.count ?? 0} />
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
