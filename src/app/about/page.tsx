import type { Metadata } from "next";
import { ButtonLink, Container, PageHeader } from "@/components/ui/ui";

export const metadata: Metadata = {
  title: "О проекте",
  description: "CarReview — сервис с характеристиками автомобилей, типичными неисправностями и отзывами владельцев.",
};

const roles = [
  ["Гость", "Читает каталог, характеристики, комплектации, неисправности и отзывы."],
  ["Пользователь", "Публикует отзывы, оценивает автомобили, редактирует свой профиль и свои отзывы."],
  ["Модератор", "Проверяет отзывы и жалобы, скрывает нарушения правил общения."],
  ["Администратор", "Управляет данными автомобилей, пользователями, ролями и настройками платформы."],
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="О проекте CarReview"
        subtitle="Платформа, где можно изучить автомобиль до покупки: характеристики, комплектации, типичные неисправности и реальные отзывы владельцев."
        crumbs={[{ label: "Главная", href: "/" }, { label: "О проекте" }]}
      />
      <Container className="max-w-3xl space-y-10 py-10">
        <section aria-labelledby="goal">
          <h2 id="goal" className="text-xl font-bold">Зачем это нужно</h2>
          <p className="mt-2 text-ink-3">
            Мы собираем в одном месте то, что обычно разбросано по форумам и каталогам: данные по каждому поколению и версии, ориентиры по стоимости обслуживания и мнения людей, которые действительно владеют автомобилем.
          </p>
        </section>

        <section aria-labelledby="roles">
          <h2 id="roles" className="text-xl font-bold">Кто что может</h2>
          <dl className="mt-3 divide-y divide-line rounded-xl border border-line">
            {roles.map(([r, t]) => (
              <div key={r} className="grid gap-1 p-4 sm:grid-cols-[10rem_1fr]">
                <dt className="font-semibold">{r}</dt>
                <dd className="text-ink-3">{t}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="rules">
          <h2 id="rules" className="text-xl font-bold">Правила отзывов</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink-3">
            <li>Критика автомобиля и отрицательные отзывы разрешены.</li>
            <li>Оскорбления, нецензурная лексика, спам и провокации скрываются модератором.</li>
            <li>Спорные случаи проверяет человек: автоматический фильтр его не заменяет.</li>
            <li>Отзыв привязан к конкретному поколению, а по возможности — к году выпуска и комплектации.</li>
          </ul>
        </section>

        <section aria-labelledby="data">
          <h2 id="data" className="text-xl font-bold">О данных</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink-3">
            <li>Неизвестные значения не заменяются выдуманными.</li>
            <li>Средние оценки считаются только по опубликованным отзывам.</li>
            <li>Сведения о неисправностях справочные: проблема не обязательно возникнет у каждого автомобиля.</li>
            <li>Рейтинг рассчитывается по опубликованным отзывам. При недостатке отзывов оценка не показывается.</li>
          </ul>
        </section>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/cars">Открыть каталог</ButtonLink>
          <ButtonLink href="/reviews/new" variant="secondary">Написать отзыв</ButtonLink>
        </div>
      </Container>
    </>
  );
}
