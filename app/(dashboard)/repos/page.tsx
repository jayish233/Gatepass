import { EmptyState } from "@/components/dashboard/empty-state";
import { InstallButton } from "@/components/dashboard/install-button";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { RepoTable } from "@/components/dashboard/repo-table";
import { getRepos } from "@/lib/api";
import { Suspense } from "react";

export const metadata = { title: "Repositories" };

export default function ReposRoute() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReposPage />
    </Suspense>
  );
}

async function ReposPage() {
  const repos = await getRepos();
  return (
    <>
      <div>
        <h1>Repositories</h1>
        <p className="gp-lead">
          {repos.length} connected {repos.length === 1 ? "repository" : "repositories"}.
        </p>
      </div>
      <RepoTable
        repos={repos}
        empty={
          <EmptyState
            message="No repositories are installed yet."
            action={<InstallButton />}
          />
        }
      />
    </>
  );
}
