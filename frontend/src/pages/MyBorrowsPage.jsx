import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, CheckCircle2, Clock, History, RotateCcw } from "lucide-react";
import { booksApi, borrowsApi } from "../api/libraryApi";
import { useToast } from "../context/ToastContext";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { StatCard } from "../components/StatCard";
import { formatDateTime } from "../utils/formatters";

export function MyBorrowsPage() {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all"); // all | borrowed | returned
  const [loading, setLoading] = useState(true);
  const [returningBookId, setReturningBookId] = useState(null);

  const fetchBorrows = useCallback(async () => {
    try {
      const data = await borrowsApi.myList();
      setRecords(data);
    } catch (err) {
      toast.error(err.message || "Failed to load your borrow history.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchBorrows();
  }, [fetchBorrows]);

  const activeCount = useMemo(
    () => records.filter((r) => r.status === "borrowed").length,
    [records]
  );
  const returnedCount = useMemo(
    () => records.filter((r) => r.status === "returned").length,
    [records]
  );

  const filteredRecords = useMemo(() => {
    if (statusFilter === "all") return records;
    return records.filter((r) => r.status === statusFilter);
  }, [records, statusFilter]);

  async function handleReturn(record) {
    setReturningBookId(record.book);
    try {
      await booksApi.returnBook(record.book);
      toast.success(`Returned "${record.book_title}".`);
      await fetchBorrows();
    } catch (err) {
      toast.error(err.message || "Could not return book.");
    } finally {
      setReturningBookId(null);
    }
  }

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">My Borrows</h1>
          <p className="page-subtitle">Track your active loans and past reading history.</p>
        </div>
        <div className="page-actions">
          <Link to="/" className="btn btn-secondary">
            <BookOpen size={16} />
            Browse Catalog
          </Link>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard
          label="Total Borrowed"
          value={records.length}
          hint="All-time loan records"
          icon={History}
          tone="primary"
        />
        <StatCard
          label="Currently Active"
          value={activeCount}
          hint="Books waiting to be returned"
          icon={Clock}
          tone="warning"
        />
        <StatCard
          label="Returned"
          value={returnedCount}
          hint="Completed loans"
          icon={CheckCircle2}
          tone="success"
        />
      </section>

      <div className="toolbar">
        <div className="filter-pills" role="group" aria-label="Filter borrow status">
          <button
            type="button"
            className={`filter-pill ${statusFilter === "all" ? "active" : ""}`}
            onClick={() => setStatusFilter("all")}
          >
            All ({records.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${statusFilter === "borrowed" ? "active" : ""}`}
            onClick={() => setStatusFilter("borrowed")}
          >
            Active ({activeCount})
          </button>
          <button
            type="button"
            className={`filter-pill ${statusFilter === "returned" ? "active" : ""}`}
            onClick={() => setStatusFilter("returned")}
          >
            Returned ({returnedCount})
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading borrow records..." />
      ) : filteredRecords.length === 0 ? (
        <EmptyState
          icon={History}
          title={statusFilter === "all" ? "No borrow history yet" : `No ${statusFilter} books`}
          description={
            statusFilter === "all"
              ? "When you borrow a book from the catalog, it will appear here."
              : "Switch filters to view your other records."
          }
          action={
            statusFilter === "all" ? (
              <Link to="/" className="btn btn-primary">
                Explore Catalog
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStatusFilter("all")}
              >
                Show All
              </button>
            )
          }
        />
      ) : (
        <div className="card table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Book</th>
                <th>Borrowed On</th>
                <th>Returned On</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => {
                const isActive = record.status === "borrowed";
                const busy = returningBookId === record.book && isActive;
                return (
                  <tr key={record.id}>
                    <td>
                      <Link to={`/books/${record.book}`} className="table-primary-cell">
                        {record.book_title}
                      </Link>
                      <div className="table-secondary-cell">{record.book_author}</div>
                    </td>
                    <td>{formatDateTime(record.borrow_date)}</td>
                    <td>{formatDateTime(record.return_date)}</td>
                    <td>
                      {isActive ? (
                        <Badge variant="warning">Borrowed</Badge>
                      ) : (
                        <Badge variant="success">Returned</Badge>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      {isActive ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleReturn(record)}
                          disabled={busy}
                        >
                          <RotateCcw size={14} />
                          {busy ? "Returning..." : "Return"}
                        </button>
                      ) : (
                        <span className="table-secondary-cell">Completed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
