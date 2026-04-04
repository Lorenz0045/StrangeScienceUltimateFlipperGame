import { Outlet, NavLink } from 'react-router-dom';
import styles from '../App.module.css';

export default function Layout() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Strange Science</h1>
        <div className={styles.subtitle}>Ultimate Flipper System</div>
      </header>

      <div className={styles.tabs}>
        <NavLink to="/" end className={({ isActive }) => `${styles.tab} ${isActive ? styles.tabActive : ''}`}>Play Match</NavLink>
        <NavLink to="/plaza" className={({ isActive }) => `${styles.tab} ${isActive ? styles.tabActive : ''}`}>Plaza</NavLink>
        <NavLink to="/stats" className={({ isActive }) => `${styles.tab} ${isActive ? styles.tabActive : ''}`}>Stats</NavLink>
      </div>

      {/* Hier wird der Inhalt der jeweiligen Unterseite gerendert */}
      <Outlet />
    </div>
  );
}