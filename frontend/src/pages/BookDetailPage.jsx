import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookMarked,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { booksApi, borrowsApi } from "../api/libraryApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Badge } from "../components/Badge";
import { BookFormModal } from "../components/BookFormModal";
import { ConfirmModal } from "../components/ConfirmModal";
import { EmptyState } from "../components/EmptyState";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { formatDate, getCoverGradient } from "../utils/formatters";

export function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [book, setBook] = useState(null);
  const [isBorrowedByUser, setIsBorrowedByUser] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchBook = useCallback(async () => {
    try {
      const [bookData, borrowsData] = await Promise.all([
        booksApi.get(id),
        borrowsApi.myList(),
      ]);
      setBook(bookData);
      setIsBorrowedByUser(
        borrowsData.some((r) => r.book === bookData.id && r.status === "borrowed")
      );
      setNotFound(false);
    } catch (err) {
      if (err.status === 404) {
        setNotFound(true);
      } else {
        toast.error(err.message || "Failed to load book details.");
      }
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    fetchBook();
  }, [fetchBook]);

  async function handleBorrow() {
    setBusy(true);
    try {
      await booksApi.borrow(book.id);
      toast.success(`Borrowed "${book.title}".`);
      await fetchBook();
    } catch (err) {
      toast.error(err.message || "Could not borrow this book.");
    } finally {
      setBusy(false);
    }
  }

  async function handleReturn() {
    setBusy(true);
    try {
      await booksApi.returnBook(book.id);
      toast.success(`Returned "${book.title}".`);
      await fetchBook();
    } catch (err) {
      toast.error(err.message || "Could not return this book.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(payload) {
    setSaving(true);
    try {
      await booksApi.update(book.id, payload);
      toast.success("Book updated successfully.");
      setEditOpen(false);
      await fetchBook();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await booksApi.remove(book.id);
      toast.success(`Deleted "${book.title}".`);
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(err.message || "Could not delete book.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading book details..." />;
  }

  if (notFound || !book) {
    return (
      <div>
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
        <EmptyState
          title="Book not found"
          description="This book may have been removed from the catalog."
          action={
            <Link to="/" className="btn btn-primary">
              Return to Catalog
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      <div className="card detail-layout">
        <div
          className="detail-cover"
          style={{ background: getCoverGradient(book.id) }}
          aria-hidden="true"
        >
          <div className="detail-cover-letter">{(book.title || "B").charAt(0).toUpperCase()}</div>
          <div className="detail-cover-caption">Library Edition</div>
        </div>

        <div className="detail-info">
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
              {book.available > 0 ? (
                <Badge variant="success">Available</Badge>
              ) : (
                <Badge variant="danger">Out of stock</Badge>
              )}
              {isBorrowedByUser && <Badge variant="info">Currently borrowed by you</Badge>}
            </div>
            <h1 className="detail-title">{book.title}</h1>
            <p className="detail-author">by {book.author}</p>
          </div>

          <div className="detail-specs">
            <div>
              <div className="spec-label">ISBN</div>
              <div className="spec-value book-isbn">{book.isbn || "Not listed"}</div>
            </div>
            <div>
              <div className="spec-label">Available Copies</div>
              <div className="spec-value">
                {book.available} of {book.quantity}
              </div>
            </div>
            <div>
              <div className="spec-label">Added On</div>
              <div className="spec-value">{formatDate(book.created_at)}</div>
            </div>
            <div>
              <div className="spec-label">Last Updated</div>
              <div className="spec-value">{formatDate(book.updated_at)}</div>
            </div>
          </div>

          <div className="detail-actions">
            {isBorrowedByUser ? (
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={handleReturn}
                disabled={busy}
              >
                <RotateCcw size={17} />
                {busy ? "Returning..." : "Return This Book"}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={handleBorrow}
                disabled={busy || book.available <= 0}
              >
                <BookMarked size={17} />
                {busy
                  ? "Borrowing..."
                  : book.available > 0
                  ? "Borrow This Book"
                  : "No Copies Available"}
              </button>
            )}

            {isAdmin && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => setEditOpen(true)}
                >
                  <Pencil size={16} /> Edit
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-lg"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 size={16} /> Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <BookFormModal
        open={editOpen}
        initialBook={book}
        onSubmit={handleSaveEdit}
        onClose={() => {
          if (!saving) setEditOpen(false);
        }}
        submitting={saving}
      />

      <ConfirmModal
        open={deleteOpen}
        title="Delete Book"
        message={`Are you sure you want to delete "${book.title}"? This action cannot be undone.`}
        confirmLabel="Delete Book"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleting) setDeleteOpen(false);
        }}
      />
    </div>
  );
}
