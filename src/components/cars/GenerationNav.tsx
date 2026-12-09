import Link from "next/link";

type Section = "overview" | "specifications" | "trims" | "problems" | "reviews";

const items: { id: Section; label: string; suffix: string }[] = [
  { id: "overview", label: "Обзор", suffix: "" },
  { id: "specifications", label: "Характеристики", suffix: "/specifications" },
  { id: "trims", label: "Комплектации", suffix: "/trims" },
  { id: "problems", label: "Неисправности", suffix: "/problems" },
  { id: "reviews", label: "Отзывы", suffix: "/reviews" },
];

export function GenerationNav({ base, active }: { base: string; active: Section }) {
  return (
    <nav aria-label="Разделы автомобиля" className="mb-6 -mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`${base}${item.suffix}`}
              aria-current={active === item.id ? "page" : undefined}
              className={`-mb-px block border-b-2 px-3 py-3 text-sm font-semibold ${
                active === item.id
                  ? "border-accent text-ink"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
