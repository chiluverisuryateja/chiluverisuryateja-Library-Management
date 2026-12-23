import { Link } from "react-router-dom";
import { BookMarked, RotateCcw, Pencil, Trash2 } from "lucide-react";
import { Badge } from "./Badge";
import { getCoverGradient } from "../utils/formatters";

export function BookCard({
  book,
  isBorrowedByUser = false,
  isAdmin = false,
  busy = false,
  onBorrow,
  onReturn,
  onEdit,
  onDelete,
}) {
  const ratio = book.quantity > 0 ? Math.min(100, (book.available / book.quantity) * 100) : 0;
  const barColor =
    book.available > 0
      ? ratio > 40
        ? "var(--success)"
        : "var(--warning)"
      : "var(--danger)";

  return (
    <article className="book-card">
      <div className="book-card-top">
        <div
          className="book-spine"
          style={{ background: getCoverGradient(book.id) }}
          aria-hidden="true"
        >
          {(book.title || "B").charAt(0).toUpperCase()}
        </div>

        <div className="book-card-body">
          <Link to={`/books/${book.id}`} className="book-title">
            {book.title}
          </Link>
          <p className="book-author">{book.author}</p>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        {book.available > 0 ? (
          <Badge variant="success">Available</Badge>
        ) : (
          <Badge variant="danger">Out of stock</Badge>
        )}
        {isBorrowedByUser && <Badge variant="info">Borrowed by you</Badge>}
      </div>

      <div>
        <div className="book-meta">
          <span className="book-isbn">{book.isbn ? `ISBN ${book.isbn}` : "No ISBN"}</span>
          <span>
            <strong style={{ color: "var(--text)" }}>{book.available}</strong> / {book.quantity}{" "}
            copies
          </span>
        </div>
        <div className="availability-bar" style={{ marginTop: 8 }}>
          <div
            className="availability-fill"
            style={{ width: `${ratio}%`, background: barColor }}
          />
        </div>
      </div>

      <div className="book-card-actions">
        {isBorrowedByUser ? (
          <button
            type="button"
            className="btn btn-secondary btn-main"
            onClick={() => onReturn(book)}
            disabled={busy}
          >
            <RotateCcw size={15} />
            {busy ? "Returning..." : "Return Book"}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-main"
            onClick={() => onBorrow(book)}
            disabled={busy || book.available <= 0}
          >
            <BookMarked size={15} />
            {busy ? "Borrowing..." : book.available > 0 ? "Borrow" : "Unavailable"}
          </button>
        )}

        {isAdmin && (
          <>
            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={() => onEdit(book)}
              title="Edit book"
              aria-label={`Edit ${book.title}`}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={() => onDelete(book)}
              title="Delete book"
              aria-label={`Delete ${book.title}`}
              style={{ color: "var(--danger)" }}
            >
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>
    </article>
  );
}
