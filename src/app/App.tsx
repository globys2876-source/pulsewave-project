import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { Compass, Heart, Home, ListMusic } from 'lucide-react';
import styles from '../styles/Layout.module.scss';
import { PlayerBar } from '../components/PlayerBar';
import { HomePage } from '../pages/HomePage';
import { CatalogPage } from '../pages/CatalogPage';
import { AlbumPage } from '../pages/AlbumPage';
import { FavoritesPage } from '../pages/FavoritesPage';
import { PlaylistsPage } from '../pages/PlaylistsPage';
import { PlaylistDetailPage } from '../pages/PlaylistDetailPage';
import { NotFoundPage } from '../pages/NotFoundPage';

const NAV_ITEMS = [
  { to: '/', label: 'Главная', icon: Home, end: true },
  { to: '/catalog', label: 'Каталог', icon: Compass, end: false },
  { to: '/favorites', label: 'Избранное', icon: Heart, end: false },
  { to: '/playlists', label: 'Плейлисты', icon: ListMusic, end: false },
];

export function App() {
  return (
    <BrowserRouter>
      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <div className={styles.brand}>
            <span className={styles.brandAccent} aria-hidden="true" />
            <span>PulseWave</span>
          </div>
          <nav className={styles.nav} aria-label="Основная навигация">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                }
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className={styles.main}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/album/:id" element={<AlbumPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/playlists" element={<PlaylistsPage />} />
            <Route path="/playlist/:id" element={<PlaylistDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <PlayerBar />

        <nav className={styles.mobileNav} aria-label="Мобильная навигация">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`
              }
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </BrowserRouter>
  );
}
