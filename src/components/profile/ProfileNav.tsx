import Link from "next/link";

export function ProfileNav({ active }: { active: "settings" | "reviews" | "favorites" | "comparisons" }) {
  const items = [
    { id: "settings", label: "Данные профиля", href: "/profile" },
    { id: "reviews", label: "Мои отзывы", href: "/profile/reviews" },
    { id: "favorites", label: "Избранное", href: "/profile/favorites" },
    { id: "comparisons", label: "Сравнения", href: "/profile/comparisons" },
  ] as const;
  return (
    <nav aria-label="Разделы профиля" className="mb-6 -mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-2">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              aria-current={active === item.id ? "page" : undefined}
              className={`-mb-px block border-b-2 px-3 py-3 text-sm font-semibold ${active === item.id ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
