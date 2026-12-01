import { NotFoundView } from "@/components/ui/NotFoundView";

export default function GlobalNotFound() {
  return (
    <NotFoundView
      backHref="/"
      backLabel="Back to Home"
      secondaryHref="/dashboard"
      secondaryLabel="Go to Dashboard"
    />
  );
}
