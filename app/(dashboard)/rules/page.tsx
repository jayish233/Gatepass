import { EmptyState } from "@/components/dashboard/empty-state";
import { InstallButton } from "@/components/dashboard/install-button";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { RulesEditor } from "@/components/dashboard/rules-editor";
import { getRules } from "@/lib/api";
import { Suspense } from "react";

export const metadata = { title: "Rules" };

export default function RulesRoute({
  searchParams,
}: {
  searchParams: Promise<{ repo?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RulesPage searchParams={searchParams} />
    </Suspense>
  );
}

async function RulesPage({
  searchParams,
}: {
  searchParams: Promise<{ repo?: string | string[] }>;
}) {
  const { repo } = await searchParams;
  const data = await getRules(Array.isArray(repo) ? repo[0] : repo);

  return (
    <>
      <div>
        <h1>Rules</h1>
        <p className="gp-lead">
          Choose which checks run{data ? ` on ${data.repo.fullName}` : ""}. Changes apply from the next scan.
        </p>
      </div>
      {data ? (
        <RulesEditor
          key={data.repo.id}
          repo={data.repo}
          repos={data.repos}
          failThreshold={data.failThreshold}
          rules={data.rules}
        />
      ) : (
        <EmptyState
          message="No repositories are installed yet."
          action={<InstallButton />}
        />
      )}
    </>
  );
}
