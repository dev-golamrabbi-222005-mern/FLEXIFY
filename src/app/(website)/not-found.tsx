import { NotFoundView } from "@/components/ui/NotFoundView";

export default function WebsiteNotFound() {
  return (
    <NotFoundView
      backHref="/"
      backLabel="Back to Home"
      secondaryHref="/exercises"
      secondaryLabel="Browse Exercises"
    />
  );
}
