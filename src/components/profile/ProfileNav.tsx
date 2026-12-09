import Link from "next/link";

export function ProfileNav({ active }: { active: "settings" | "reviews" }) {
  const items = [
    { id: "settings", label: "Данные профиля", href: "/profile" },
    { id: "reviews", label: "Мои отзывы", href: "/profile/reviews" },
  ] as const;
  return (
    <nav aria-label="Разделы профиля" className="mb-6 border-b border-line">
      <ul className="flex gap-2">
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
