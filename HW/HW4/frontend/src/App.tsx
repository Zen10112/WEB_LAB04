import { Link, NavLink, Outlet, Route, Routes } from 'react-router';
import FairPlayAppealPortal from './FairPlayAppealPortal.jsx';
import SwipeDeck from './SwipeDeck.jsx';
import { playerNames } from './dossiers.js';

function AppLayout() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <nav className="site-nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/swipe">Swipe Deck</NavLink>
          {Array.from(playerNames, ([id, displayName]) => (
            <NavLink key={id} to={`/dossier/${id}`} caseSensitive>{displayName}</NavLink>
          ))}
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}

function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <Link to="/">Return home</Link>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={
          <>
            <h1>WEB-LAB04 Homework 4</h1>
            <p>Choose the Swipe Deck or a FairPlay dossier from the navigation.</p>
          </>
        } />
        <Route path="swipe" element={<SwipeDeck />} />
        <Route path="dossier/:playerID" element={<FairPlayAppealPortal notFound={<NotFound />} />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
