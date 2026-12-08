import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function DashboardNotFound() {
  return (
    <EmptyState
      message="That repository or scan is not in the sample data."
      action={
        <Button asChild>
          <Link href="/overview">Back to overview</Link>
        </Button>
      }
    />
  );
}
