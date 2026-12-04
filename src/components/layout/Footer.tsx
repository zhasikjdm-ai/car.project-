import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 bg-ink text-white/70">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="text-lg font-bold text-white">CarReview</p>
          <p className="mt-2 text-sm">
            Характеристики, комплектации, типичные неисправности и отзывы владельцев в одном месте.
          </p>
        </div>
        <nav aria-label="Разделы сайта">
          <p className="text-sm font-semibold text-white">Разделы</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            <li><Link href="/cars" className="hover:text-white">Каталог автомобилей</Link></li>
            <li><Link href="/compare" className="hover:text-white">Сравнение</Link></li>
            <li><Link href="/reviews/new" className="hover:text-white">Написать отзыв</Link></li>
            <li><Link href="/about" className="hover:text-white">О проекте</Link></li>
          </ul>
        </nav>
        <div>
          <p className="text-sm font-semibold text-white">Важно</p>
          <p className="mt-2 text-sm">
            Рейтинг рассчитывается по опубликованным отзывам. Сведения о неисправностях носят справочный характер и не означают, что проблема есть у каждого автомобиля.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} CarReview</div>
    </footer>
  );
}
