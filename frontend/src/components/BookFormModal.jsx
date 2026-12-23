import { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";

export function BookFormModal({ open, initialBook = null, onSubmit, onClose, submitting = false }) {
  const isEditing = Boolean(initialBook);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setTitle(initialBook?.title || "");
      setAuthor(initialBook?.author || "");
      setIsbn(initialBook?.isbn || "");
      setQuantity(String(initialBook?.quantity ?? 1));
      setError("");
    }
  }, [open, initialBook]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    const trimmedAuthor = author.trim();
    const parsedQty = Number.parseInt(quantity, 10);

    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }
    if (!trimmedAuthor) {
      setError("Author is required.");
      return;
    }
    if (Number.isNaN(parsedQty) || parsedQty < 0) {
      setError("Quantity must be 0 or greater.");
      return;
    }

    const payload = {
      title: trimmedTitle,
      author: trimmedAuthor,
      isbn: isbn.trim() || null,
      quantity: parsedQty,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || "Could not save book.");
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{isEditing ? "Edit Book" : "Add New Book"}</h3>
          <button
            type="button"
            className="icon-btn-close"
            onClick={onClose}
            aria-label="Close modal"
            disabled={submitting}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body form-stack">
            {error && (
              <div className="alert alert-danger" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="book-title" className="form-label">
                Book Title
              </label>
              <input
                id="book-title"
                type="text"
                className="form-input"
                placeholder="e.g. Clean Code"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-author" className="form-label">
                Author
              </label>
              <input
                id="book-author"
                type="text"
                className="form-input"
                placeholder="e.g. Robert C. Martin"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-isbn" className="form-label">
                ISBN <span className="form-label-optional">(optional)</span>
              </label>
              <input
                id="book-isbn"
                type="text"
                className="form-input"
                placeholder="e.g. 9780132350884"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                maxLength={32}
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-quantity" className="form-label">
                Total Copies
              </label>
              <input
                id="book-quantity"
                type="number"
                className="form-input"
                min={0}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
              {isEditing && (
                <span className="form-hint">
                  Currently {initialBook.available} of {initialBook.quantity} available.
                  Available copies adjust automatically when you change total copies.
                </span>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : isEditing ? "Save Changes" : "Add Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
