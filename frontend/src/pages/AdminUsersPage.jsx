import { useEffect, useMemo, useState } from "react";
import { Search, Shield, Users, X } from "lucide-react";
import { adminApi } from "../api/libraryApi";
import { useToast } from "../context/ToastContext";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { StatCard } from "../components/StatCard";
import { formatDateTime, getInitials } from "../utils/formatters";

export function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all"); // all | user | admin
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadUsers() {
      try {
        const data = await adminApi.users();
        if (active) setUsers(data);
      } catch (err) {
        if (active) toast.error(err.message || "Failed to load users.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadUsers();
    return () => {
      active = false;
    };
  }, [toast]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesSearch = !q || u.username.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [users, search, roleFilter]);

  const adminCount = useMemo(() => users.filter((u) => u.role === "admin").length, [users]);
  const memberCount = useMemo(() => users.filter((u) => u.role === "user").length, [users]);

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Directory of all registered library accounts and roles.</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard label="Total Accounts" value={users.length} icon={Users} tone="primary" />
        <StatCard label="Members" value={memberCount} icon={Users} tone="info" />
        <StatCard label="Administrators" value={adminCount} icon={Shield} tone="warning" />
      </section>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <Search size={16} className="search-box-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search users"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="filter-pills" role="group" aria-label="Filter by role">
            <button
              type="button"
              className={`filter-pill ${roleFilter === "all" ? "active" : ""}`}
              onClick={() => setRoleFilter("all")}
            >
              All
            </button>
            <button
              type="button"
              className={`filter-pill ${roleFilter === "user" ? "active" : ""}`}
              onClick={() => setRoleFilter("user")}
            >
              Members
            </button>
            <button
              type="button"
              className={`filter-pill ${roleFilter === "admin" ? "active" : ""}`}
              onClick={() => setRoleFilter("admin")}
            >
              Admins
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading users..." />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try adjusting your search or role filter."
        />
      ) : (
        <div className="card table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((account) => (
                <tr key={account.id}>
                  <td className="table-secondary-cell">#{account.id}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div
                        className="avatar"
                        style={{
                          width: 30,
                          height: 30,
                          fontSize: "0.72rem",
                          background:
                            account.role === "admin" ? "var(--accent)" : "var(--primary)",
                        }}
                      >
                        {getInitials(account.username)}
                      </div>
                      <span className="table-primary-cell">{account.username}</span>
                    </div>
                  </td>
                  <td>
                    {account.role === "admin" ? (
                      <Badge variant="warning">Admin</Badge>
                    ) : (
                      <Badge variant="neutral">Member</Badge>
                    )}
                  </td>
                  <td>{formatDateTime(account.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
