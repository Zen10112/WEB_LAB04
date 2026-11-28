import { Link, NavLink, Outlet, Route, Routes, useParams } from 'react-router';

const players = new Map([
  ['himass', 'Himass'],
  ['tanvuu', 'TanVuu'],
]);

function AppLayout() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <nav className="site-nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/swipe">Swipe Deck</NavLink>
          {Array.from(players, ([id, name]) => (
            <NavLink key={id} to={`/dossier/${id}`}>{name}</NavLink>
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

function DossierPlaceholder() {
  const { playerID } = useParams();
  const name = playerID && players.get(playerID);

  if (!name) return <NotFound />;

  return (
    <>
      <h1>{name} dossier</h1>
      <p>FairPlay Appeal Portal · Illustrative case study</p>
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
        <Route path="swipe" element={
          <>
            <h1>Swipe Deck</h1>
            <p lang="vi">Hẹn hò nhưng không yêu</p>
          </>
        } />
        <Route path="dossier/:playerID" element={<DossierPlaceholder />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
