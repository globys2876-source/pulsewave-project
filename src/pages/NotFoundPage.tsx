import { Link } from 'react-router-dom';
import pages from '../styles/Pages.module.scss';

export function NotFoundPage() {
  return (
    <section className={pages.page}>
      <h1 className={pages.pageTitle}>404 — Страница не найдена</h1>
      <div>
        <Link to="/" className={pages.genreChip}>
          Вернуться на главную
        </Link>
      </div>
    </section>
  );
}
