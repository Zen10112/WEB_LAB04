// @ts-check
import { useEffect } from 'react';
import { Link, NavLink, Outlet, Route, Routes } from 'react-router';
import PhotoGalleryLayout from './PhotoGalleryLayout.jsx';
import { photos } from './photos';

/** @param {{ title: string, children: import('react').ReactNode }} props */
function GalleryPage({ title, children }) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return children;
}

function GalleryAppLayout() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="header-inner">
          <p className="site-name">Field Archive</p>
          <nav className="collection-nav" aria-label="Collections">
            <NavLink to="/" end>Overview</NavLink>
            <NavLink to="/gallery" end>Photos</NavLink>
            <NavLink to="/evidence" end>Evidence</NavLink>
          </nav>
        </div>
      </header>
      <main className="site-main" id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}

function GalleryIndex() {
  const { thumbnail, alt } = photos[0];

  return (
    <section className="gallery-overview" aria-labelledby="overview-title">
      <div className="overview-copy">
        <h1 id="overview-title">Photo &amp; Evidence Gallery</h1>
        <p>Browse landscape photographs and illustrative field documentation.</p>
        <div className="overview-links">
          <Link className="collection-link collection-link-primary" to="/gallery">Browse photos</Link>
          <Link className="collection-link" to="/evidence">View evidence</Link>
        </div>
      </div>
      <img
        className="overview-image"
        src={thumbnail.src}
        srcSet={thumbnail.srcSet}
        sizes="(max-width: 53rem) calc(100vw - 2rem), (max-width: 75rem) calc(54.55vw - 1.09rem), 40rem"
        alt={alt}
        width={thumbnail.width}
        height={thumbnail.height}
        fetchPriority="high"
      />
    </section>
  );
}

function NotFound() {
  return (
    <section className="collection-heading">
      <h1>404 · Page not found</h1>
      <Link className="collection-link" to="/">Back to overview</Link>
    </section>
  );
}

export default function GalleryApp() {
  const siteTitle = 'Photo & Evidence Gallery';

  return (
    <Routes>
      <Route element={<GalleryAppLayout />}>
        <Route index element={<GalleryPage title={siteTitle}><GalleryIndex /></GalleryPage>} />
        <Route path="gallery" element={<GalleryPage title={`Photos | ${siteTitle}`}><PhotoGalleryLayout collection="photos" /></GalleryPage>} />
        <Route path="evidence" element={<GalleryPage title={`Evidence | ${siteTitle}`}><PhotoGalleryLayout collection="evidence" /></GalleryPage>} />
        <Route path="*" element={<GalleryPage title={`Page not found | ${siteTitle}`}><NotFound /></GalleryPage>} />
      </Route>
    </Routes>
  );
}
