import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  BookMarked,
  CheckCircle2,
  History,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { booksApi, borrowsApi } from "../api/libraryApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { BookCard } from "../components/BookCard";
import { BookFormModal } from "../components/BookFormModal";
import { ConfirmModal } from "../components/ConfirmModal";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { StatCard } from "../components/StatCard";

export function CatalogPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [books, setBooks] = useState([]);
  const [myBorrows, setMyBorrows] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | available | borrowed
  const [viewMode, setViewMode] = useState("grid"); // grid | table
  const [loading, setLoading] = useState(true);
  const [busyBookId, setBusyBookId] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [savingBook, setSavingBook] = useState(false);

  const [deletingBook, setDeletingBook] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Debounce search queries to keep API calls snappy and light
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchData = useCallback(
    async (query, signal) => {
      try {
        const [booksData, borrowsData] = await Promise.all([
          booksApi.list(query, signal),
          borrowsApi.myList(),
        ]);
        setBooks(booksData);
        setMyBorrows(borrowsData);
      } catch (err) {
        if (err.name === "AbortError") return;
        toast.error(err.message || "Failed to load catalog.");
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchData(debouncedSearch, controller.signal);
    return () => controller.abort();
  }, [debouncedSearch, fetchData]);

  const activeBorrowedIds = useMemo(() => {
    const ids = new Set();
    for (const record of myBorrows) {
      if (record.status === "borrowed") {
        ids.add(record.book);
      }
    }
    return ids;
  }, [myBorrows]);

  const filteredBooks = useMemo(() => {
    if (filter === "available") {
      return books.filter((b) => b.available > 0);
    }
    if (filter === "borrowed") {
      return books.filter((b) => activeBorrowedIds.has(b.id));
    }
    return books;
  }, [books, filter, activeBorrowedIds]);

  const totalAvailableCopies = useMemo(
    () => books.reduce((sum, b) => sum + b.available, 0),
    [books]
  );

  async function handleBorrow(book) {
    setBusyBookId(book.id);
    try {
      await booksApi.borrow(book.id);
      toast.success(`Borrowed "${book.title}".`);
      await fetchData(debouncedSearch);
    } catch (err) {
      toast.error(err.message || "Could not borrow this book.");
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleReturn(book) {
    setBusyBookId(book.id);
    try {
      await booksApi.returnBook(book.id);
      toast.success(`Returned "${book.title}".`);
      await fetchData(debouncedSearch);
    } catch (err) {
      toast.error(err.message || "Could not return this book.");
    } finally {
      setBusyBookId(null);
    }
  }

  function openAddModal() {
    setEditingBook(null);
    setFormOpen(true);
  }

  function openEditModal(book) {
    setEditingBook(book);
    setFormOpen(true);
  }

  async function handleSaveBook(payload) {
    setSavingBook(true);
    try {
      if (editingBook) {
        await booksApi.update(editingBook.id, payload);
        toast.success(`Updated "${payload.title}".`);
      } else {
        await booksApi.create(payload);
        toast.success(`Added "${payload.title}" to catalog.`);
      }
      setFormOpen(false);
      setEditingBook(null);
      await fetchData(debouncedSearch);
    } finally {
      setSavingBook(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingBook) return;
    setDeleteLoading(true);
    try {
      await booksApi.remove(deletingBook.id);
      toast.success(`Deleted "${deletingBook.title}".`);
      setDeletingBook(null);
      await fetchData(debouncedSearch);
    } catch (err) {
      toast.error(err.message || "Could not delete book.");
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Book Catalog</h1>
          <p className="page-subtitle">Browse, search, and borrow titles from the collection.</p>
        </div>
        {isAdmin && (
          <div className="page-actions">
            <button type="button" className="btn btn-primary" onClick={openAddModal}>
              <Plus size={16} />
              Add Book
            </button>
          </div>
        )}
      </header>

      <section className="stats-grid">
        <StatCard
          label="Books Found"
          value={books.length}
          hint={debouncedSearch ? `Matching "${debouncedSearch}"` : "Total catalog titles"}
          icon={BookOpen}
          tone="primary"
        />
        <StatCard
          label="Available Copies"
          value={totalAvailableCopies}
          hint="Ready to borrow now"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="My Active Borrows"
          value={activeBorrowedIds.size}
          hint="Currently checked out"
          icon={History}
          tone="info"
        />
      </section>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <Search size={16} className="search-box-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by title, author, or ISBN..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search books"
            />
            {searchInput && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="filter-pills" role="group" aria-label="Filter books">
            <button
              type="button"
              className={`filter-pill ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All
            </button>
            <button
              type="button"
              className={`filter-pill ${filter === "available" ? "active" : ""}`}
              onClick={() => setFilter("available")}
            >
              Available
            </button>
            <button
              type="button"
              className={`filter-pill ${filter === "borrowed" ? "active" : ""}`}
              onClick={() => setFilter("borrowed")}
            >
              My Borrows
            </button>
          </div>
        </div>

        <div className="view-toggle" role="group" aria-label="Toggle layout">
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            title="Grid view"
          >
            <LayoutGrid size={17} />
          </button>
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
            onClick={() => setViewMode("table")}
            aria-label="Table view"
            title="Table view"
          >
            <List size={17} />
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading book catalog..." />
      ) : filteredBooks.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={debouncedSearch || filter !== "all" ? "No matching books" : "Catalog is empty"}
          description={
            debouncedSearch || filter !== "all"
              ? "Try adjusting your search query or filter selection."
              : isAdmin
              ? "Add your first book to get the library started."
              : "No books have been added to the library yet."
          }
          action={
            debouncedSearch || filter !== "all" ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearchInput("");
                  setFilter("all");
                }}
              >
                Reset Filters
              </button>
            ) : isAdmin ? (
              <button type="button" className="btn btn-primary" onClick={openAddModal}>
                <Plus size={16} />
                Add First Book
              </button>
            ) : null
          }
        />
      ) : viewMode === "grid" ? (
        <div className="books-grid">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              isBorrowedByUser={activeBorrowedIds.has(book.id)}
              isAdmin={isAdmin}
              busy={busyBookId === book.id}
              onBorrow={handleBorrow}
              onReturn={handleReturn}
              onEdit={openEditModal}
              onDelete={setDeletingBook}
            />
          ))}
        </div>
      ) : (
        <div className="card table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Copies</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBooks.map((book) => {
                const isBorrowed = activeBorrowedIds.has(book.id);
                const busy = busyBookId === book.id;
                return (
                  <tr key={book.id}>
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
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {book.available > 0 ? (
                          <Badge variant="success">Available</Badge>
                        ) : (
                          <Badge variant="danger">Out of stock</Badge>
                        )}
                        {isBorrowed && <Badge variant="info">Borrowed</Badge>}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions">
                        {isBorrowed ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleReturn(book)}
                            disabled={busy}
                          >
                            <RotateCcw size={14} />
                            Return
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleBorrow(book)}
                            disabled={busy || book.available <= 0}
                          >
                            <BookMarked size={14} />
                            Borrow
                          </button>
                        )}
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm btn-icon"
                              onClick={() => openEditModal(book)}
                              aria-label={`Edit ${book.title}`}
                            >
                              <Pencil size={15} />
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
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <BookFormModal
        open={formOpen}
        initialBook={editingBook}
        onSubmit={handleSaveBook}
        onClose={() => {
          if (!savingBook) {
            setFormOpen(false);
            setEditingBook(null);
          }
        }}
        submitting={savingBook}
      />

      <ConfirmModal
        open={Boolean(deletingBook)}
        title="Delete Book"
        message={
          deletingBook
            ? `Are you sure you want to permanently remove "${deletingBook.title}" by ${deletingBook.author}? This will also remove associated borrow records.`
            : ""
        }
        confirmLabel="Delete Book"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          if (!deleteLoading) setDeletingBook(null);
        }}
      />
    </div>
  );
}
