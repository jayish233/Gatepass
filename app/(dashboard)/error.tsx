"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { OctagonX } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Alert variant="destructive">
      <OctagonX />
      <AlertTitle>Could not load this page</AlertTitle>
      <AlertDescription>{error.message}</AlertDescription>
      <div className="pt-3">
        <Button variant="outline" onClick={reset}>
          Retry
        </Button>
      </div>
    </Alert>
  );
}
