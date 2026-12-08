import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { GateShell } from "@/components/gatepass/shell";
import { getShell } from "@/lib/api";
import { Suspense } from "react";

export default function DashboardLayout({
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
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const { accountLogin, repos } = await getShell();
  return (
    <GateShell accountLogin={accountLogin} repos={repos}>
      {children}
    </GateShell>
  );
}
