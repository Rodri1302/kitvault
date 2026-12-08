import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        👕
      </span>
      <span className="brand-name">
        Kit<strong>Vault</strong>
      </span>
    </span>
  );
}

/** App shell for signed-in pages: header with navigation + page content. */
export function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      navigate("/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="container header-inner">
          <Link to="/shirts" className="brand-link">
            <Brand />
          </Link>
          <nav className="main-nav" aria-label="Main">
            <NavLink to="/shirts" end>
              My shirts
            </NavLink>
            <NavLink to="/shirts/new">Add shirt</NavLink>
          </nav>
          <div className="user-menu">
            <span className="user-name" title={user?.email ?? undefined}>
              {user?.name || user?.email}
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      </header>
      <main className="container app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <div className="container">
          KitVault · Full-stack CRUD project · React + Express + Prisma + Auth.js
        </div>
      </footer>
    </div>
  );
}
