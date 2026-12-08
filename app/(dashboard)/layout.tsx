import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { GateShell } from "@/components/gatepass/shell";
import { Suspense } from "react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="gp">
          <div className="gp-body">
            <PageSkeleton />
          </div>
        </div>
      }
    >
      <GateShell>{children}</GateShell>
    </Suspense>
  );
}
