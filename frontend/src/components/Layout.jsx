import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BookOpen,
  History,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Users,
  ClipboardList,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getInitials } from "../utils/formatters";

export function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await logout();
    toast.info("You have been logged out.");
    navigate("/login", { replace: true });
  }

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={closeSidebar} aria-hidden="true" />
      )}

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Library size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="brand-title">Athenaeum</div>
            <div className="brand-subtitle">Library System</div>
          </div>
          {sidebarOpen && (
            <button
              type="button"
              className="icon-btn-close"
              onClick={closeSidebar}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Library</div>
          <NavLink to="/" end className="nav-link" onClick={closeSidebar}>
            <BookOpen size={18} />
            <span>Book Catalog</span>
          </NavLink>
          <NavLink to="/my-borrows" className="nav-link" onClick={closeSidebar}>
            <History size={18} />
            <span>My Borrows</span>
          </NavLink>

          {isAdmin && (
            <>
              <div className="nav-section-label">Administration</div>
              <NavLink to="/admin" end className="nav-link" onClick={closeSidebar}>
                <LayoutDashboard size={18} />
                <span>Manage Books</span>
              </NavLink>
              <NavLink to="/admin/users" className="nav-link" onClick={closeSidebar}>
                <Users size={18} />
                <span>Users</span>
              </NavLink>
              <NavLink to="/admin/borrows" className="nav-link" onClick={closeSidebar}>
                <ClipboardList size={18} />
                <span>All Borrows</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar">{getInitials(user?.username)}</div>
            <div className="user-pill-info">
              <div className="user-pill-name">{user?.username}</div>
              <div className="user-pill-role">{user?.role}</div>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-block" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="mobile-topbar">
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <div className="mobile-brand">
            <Library size={19} color="var(--primary)" />
            <span>Athenaeum</span>
          </div>
          <div className="avatar" style={{ width: 32, height: 32, fontSize: "0.75rem" }}>
            {getInitials(user?.username)}
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
