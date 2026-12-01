import { ButtonLink, Container } from "@/components/ui/ui";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent-dark">Ошибка 404</p>
      <h1 className="mt-2 text-3xl font-bold">Страница не найдена</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">
        Возможно, ссылка устарела или такого автомобиля пока нет в каталоге.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <ButtonLink href="/">На главную</ButtonLink>
        <ButtonLink href="/cars" variant="secondary">В каталог</ButtonLink>
      </div>
    </Container>
  );
}
