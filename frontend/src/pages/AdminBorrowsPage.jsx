import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ClipboardList, Clock, Search, X } from "lucide-react";
import { adminApi } from "../api/libraryApi";
import { useToast } from "../context/ToastContext";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { StatCard } from "../components/StatCard";
import { formatDateTime } from "../utils/formatters";

export function AdminBorrowsPage() {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | borrowed | returned
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadBorrows() {
      try {
        const data = await adminApi.borrows();
        if (active) setRecords(data);
      } catch (err) {
        if (active) toast.error(err.message || "Failed to load borrow records.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBorrows();
    return () => {
      active = false;
    };
  }, [toast]);

  const activeCount = useMemo(
    () => records.filter((r) => r.status === "borrowed").length,
    [records]
  );
  const returnedCount = useMemo(
    () => records.filter((r) => r.status === "returned").length,
    [records]
  );

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      const matchesSearch =
        !q ||
        r.username.toLowerCase().includes(q) ||
        r.book_title.toLowerCase().includes(q) ||
        r.book_author.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [records, search, statusFilter]);

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">All Borrow Records</h1>
          <p className="page-subtitle">Complete circulation ledger across all members and books.</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard
          label="Total Records"
          value={records.length}
          icon={ClipboardList}
          tone="primary"
        />
        <StatCard
          label="Currently Borrowed"
          value={activeCount}
          icon={Clock}
          tone="warning"
        />
        <StatCard
          label="Returned"
          value={returnedCount}
          icon={CheckCircle2}
          tone="success"
        />
      </section>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <Search size={16} className="search-box-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by username, book, or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search borrow records"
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

          <div className="filter-pills" role="group" aria-label="Filter by status">
            <button
              type="button"
              className={`filter-pill ${statusFilter === "all" ? "active" : ""}`}
              onClick={() => setStatusFilter("all")}
            >
              All
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === "borrowed" ? "active" : ""}`}
              onClick={() => setStatusFilter("borrowed")}
            >
              Active
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === "returned" ? "active" : ""}`}
              onClick={() => setStatusFilter("returned")}
            >
              Returned
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading circulation ledger..." />
      ) : filteredRecords.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No borrow records found"
          description="Borrow activity will appear here once members start checking out books."
        />
      ) : (
        <div className="card table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Member</th>
                <th>Book</th>
                <th>Borrowed On</th>
                <th>Returned On</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id}>
                  <td className="table-secondary-cell">#{record.id}</td>
                  <td className="table-primary-cell">{record.username}</td>
                  <td>
                    <Link to={`/books/${record.book}`} className="table-primary-cell">
                      {record.book_title}
                    </Link>
                    <div className="table-secondary-cell">{record.book_author}</div>
                  </td>
                  <td>{formatDateTime(record.borrow_date)}</td>
                  <td>{formatDateTime(record.return_date)}</td>
                  <td>
                    {record.status === "borrowed" ? (
                      <Badge variant="warning">Borrowed</Badge>
                    ) : (
                      <Badge variant="success">Returned</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
