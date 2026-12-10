import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      setMobileOpen(false);
      navigate("/");
    } catch {
      // handled via auth listener
    }
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "px-3.5 py-1.5 rounded-full bg-secondary text-on-secondary transition-colors duration-150"
      : "px-3.5 py-1.5 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors duration-150";

  const mobileLinkClass = ({ isActive }) =>
    isActive
      ? "px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"
      : "px-3 py-1.5 rounded-full bg-surface-secondary text-on-surface-variant font-label text-label-md";

  return (
    <header className="bg-surface border-b border-border sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="9" fill="#A35F3E" />
            <path
              d="M14 6.5C10.96 6.5 8.5 8.96 8.5 12C8.5 16.12 14 21.5 14 21.5C14 21.5 19.5 16.12 19.5 12C19.5 8.96 17.04 6.5 14 6.5Z"
              stroke="#FFFFFF"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <circle cx="14" cy="12" r="2" fill="#D5BBA5" />
          </svg>
          <div className="flex items-baseline gap-0.5">
            <span className="font-headline text-title-lg text-on-surface tracking-tight">
              Mil
            </span>
            <span className="font-editorial italic text-headline-md text-primary">
              Gaya
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center bg-surface-secondary border border-border rounded-full p-1 gap-1"
        >
          <NavLink to="/" end className={navLinkClass}>
            <span className="font-label text-label-md">Home</span>
          </NavLink>
          <NavLink to="/explore" className={navLinkClass}>
            <span className="font-label text-label-md">Explore Items</span>
          </NavLink>
          <a
            href="/#how-it-works"
            className="px-3.5 py-1.5 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors duration-150"
          >
            <span className="font-label text-label-md">How It Works</span>
          </a>
          <NavLink to="/dashboard" className={navLinkClass}>
            <span className="font-label text-label-md">My Dashboard</span>
          </NavLink>
          <NavLink to="/claims" className={navLinkClass}>
            <span className="font-label text-label-md">Claims</span>
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="hidden sm:inline-flex font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-150"
            >
              Sign Out
            </button>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-150"
            >
              Sign In
            </Link>
          )}

          <Link
            to="/report"
            className="w-fit inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-150"
          >
            <span className="font-label text-label-md">Report an Item</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-border bg-surface-container text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-surface-container px-4 py-3">
          <nav aria-label="Mobile" className="flex flex-wrap gap-2">
            <NavLink to="/" end className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/explore" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              Explore Items
            </NavLink>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-1.5 rounded-full bg-surface-secondary text-on-surface-variant font-label text-label-md"
            >
              How It Works
            </a>
            <NavLink to="/dashboard" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              My Dashboard
            </NavLink>
            <NavLink to="/claims" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              Claims
            </NavLink>
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3 py-1.5 rounded-full bg-surface-secondary text-on-surface-variant font-label text-label-md"
              >
                Sign Out
              </button>
            ) : (
              <NavLink to="/login" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
                Sign In
              </NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
