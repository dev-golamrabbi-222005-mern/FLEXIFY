import { NotFoundView } from "@/components/ui/NotFoundView";

export default function DashboardNotFound() {
  return (
    <NotFoundView
      backHref="/dashboard"
      backLabel="Back to Dashboard"
      secondaryHref="/"
      secondaryLabel="Visit Homepage"
      fullScreen={false}
    />
  );
}
