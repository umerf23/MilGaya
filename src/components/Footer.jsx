import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-surface-container border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-headline text-title-sm text-on-surface">
            Mil<span className="font-editorial italic text-primary">Gaya</span>
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">
            — Lost &amp; Found, Reconnected. Rawalpindi &amp; Islamabad.
          </span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-5">
          <Link to="/explore" className="font-label text-label-md text-on-surface-variant hover:text-on-surface">
            Explore Items
          </Link>
          <Link to="/report" className="font-label text-label-md text-on-surface-variant hover:text-on-surface">
            Report an Item
          </Link>
          <Link to="/dashboard" className="font-label text-label-md text-on-surface-variant hover:text-on-surface">
            My Dashboard
          </Link>
          <Link to="/claims" className="font-label text-label-md text-on-surface-variant hover:text-on-surface">
            Claims
          </Link>
        </nav>
      </div>
    </footer>
  );
}
