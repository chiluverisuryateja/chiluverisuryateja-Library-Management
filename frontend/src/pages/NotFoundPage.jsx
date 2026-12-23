import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { EmptyState } from "../components/EmptyState";

export function NotFoundPage() {
  return (
    <div style={{ maxWidth: 520, margin: "64px auto", padding: "0 20px" }}>
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you're looking for doesn't exist or has been moved."
        action={
          <Link to="/" className="btn btn-primary">
            Back to Book Catalog
          </Link>
        }
      />
    </div>
  );
}
