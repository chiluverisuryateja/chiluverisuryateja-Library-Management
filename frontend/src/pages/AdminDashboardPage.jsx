import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  ClipboardList,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
  CheckCircle2,
} from "lucide-react";
import { adminApi, booksApi } from "../api/libraryApi";
import { useToast } from "../context/ToastContext";
import { Badge } from "../components/Badge";
import { BookFormModal } from "../components/BookFormModal";
import { ConfirmModal } from "../components/ConfirmModal";
import { EmptyState } from "../components/EmptyState";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { StatCard } from "../components/StatCard";

export function AdminDashboardPage() {
  const toast = useToast();

  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deletingBook, setDeletingBook] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [booksData, usersData, borrowsData] = await Promise.all([
        booksApi.list(),
        adminApi.users(),
        adminApi.borrows(),
      ]);
      setBooks(booksData);
      setUsers(usersData);
      setBorrows(borrowsData);
    } catch (err) {
      toast.error(err.message || "Failed to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.isbn || "").toLowerCase().includes(q)
    );
  }, [books, search]);

  const totalCopies = useMemo(() => books.reduce((sum, b) => sum + b.quantity, 0), [books]);
  const totalAvailable = useMemo(() => books.reduce((sum, b) => sum + b.available, 0), [books]);
  const activeBorrowsCount = useMemo(
    () => borrows.filter((r) => r.status === "borrowed").length,
    [borrows]
  );

  async function handleSaveBook(payload) {
    setSaving(true);
    try {
      if (editingBook) {
        await booksApi.update(editingBook.id, payload);
        toast.success(`Updated "${payload.title}".`);
      } else {
        await booksApi.create(payload);
        toast.success(`Added "${payload.title}".`);
      }
      setFormOpen(false);
      setEditingBook(null);
      await fetchAll();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBook() {
    if (!deletingBook) return;
    setDeleting(true);
    try {
      await booksApi.remove(deletingBook.id);
      toast.success(`Deleted "${deletingBook.title}".`);
      setDeletingBook(null);
      await fetchAll();
    } catch (err) {
      toast.error(err.message || "Could not delete book.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Manage Books</h1>
          <p className="page-subtitle">Add, update, and remove books across the library catalog.</p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingBook(null);
              setFormOpen(true);
            }}
          >
            <Plus size={16} />
            Add Book
          </button>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard
          label="Total Titles"
          value={books.length}
          hint={`${totalCopies} total copies`}
          icon={BookOpen}
          tone="primary"
        />
        <StatCard
          label="Available Copies"
          value={totalAvailable}
          hint="Currently on shelves"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Registered Users"
          value={users.length}
          hint="Members & admins"
          icon={Users}
          tone="info"
        />
        <StatCard
          label="Active Loans"
          value={activeBorrowsCount}
          hint={`${borrows.length} total borrow records`}
          icon={ClipboardList}
          tone="warning"
        />
      </section>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} className="search-box-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Filter books by title, author, or ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Filter catalog books"
          />
          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear filter"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading admin dashboard..." />
      ) : filteredBooks.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={search ? "No books match your filter" : "No books in catalog"}
          description={
            search
              ? "Try a different search term."
              : "Click 'Add Book' to add your first title."
          }
          action={
            !search && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingBook(null);
                  setFormOpen(true);
                }}
              >
                <Plus size={16} /> Add Book
              </button>
            )
          }
        />
      ) : (
        <div className="card table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Available / Total</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBooks.map((book) => (
                <tr key={book.id}>
                  <td className="table-secondary-cell">#{book.id}</td>
                  <td>
                    <Link to={`/books/${book.id}`} className="table-primary-cell">
                      {book.title}
                    </Link>
                  </td>
                  <td>{book.author}</td>
                  <td>
                    <span className="book-isbn">{book.isbn || "—"}</span>
                  </td>
                  <td>
                    <strong>{book.available}</strong> / {book.quantity}
                  </td>
                  <td>
                    {book.available > 0 ? (
                      <Badge variant="success">Available</Badge>
                    ) : (
                      <Badge variant="danger">Out of stock</Badge>
                    )}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setEditingBook(book);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm btn-icon"
                        style={{ color: "var(--danger)" }}
                        onClick={() => setDeletingBook(book)}
                        aria-label={`Delete ${book.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <BookFormModal
        open={formOpen}
        initialBook={editingBook}
        onSubmit={handleSaveBook}
        onClose={() => {
          if (!saving) {
            setFormOpen(false);
            setEditingBook(null);
          }
        }}
        submitting={saving}
      />

      <ConfirmModal
        open={Boolean(deletingBook)}
        title="Delete Book"
        message={
          deletingBook
            ? `Permanently delete "${deletingBook.title}" by ${deletingBook.author}?`
            : ""
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteBook}
        onClose={() => {
          if (!deleting) setDeletingBook(null);
        }}
      />
    </div>
  );
}
