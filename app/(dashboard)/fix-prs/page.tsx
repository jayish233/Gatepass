import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { assertReady, readView } from "@/lib/view";
import { Suspense } from "react";

export const metadata = { title: "Fix PRs" };

const pulls = [
  ["#42", "flokpath", "Add the background-location purpose string", "CI running", "run"],
  ["#39", "flokpath", "Declare the foreground service type", "Verified", "pass"],
  ["#31", "nutriscan", "Raise targetSdk to the Play requirement", "Waiting for review", "warn"],
] as const;

export default function FixPrsRoute({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FixPrsPage searchParams={searchParams} />
    </Suspense>
  );
}

async function FixPrsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const view = await readView(searchParams);
  assertReady(view);

  return (
    <>
      <div>
        <h1>Fix PRs</h1>
        <p className="gp-lead">9 of 12 merged. 3 waiting for review. Nothing is pushed to the default branch.</p>
      </div>
      <section className="gp-card" style={{ overflow: "auto" }}>
        <table className="gp-table">
          <thead>
            <tr>
              <th>Pull request</th>
              <th>Repository</th>
              <th>Change</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {pulls.map(([number, repo, title, status, tone]) => (
              <tr key={number}>
                <td className="mono">{number}</td>
                <td>{repo}</td>
                <td>{title}</td>
                <td>
                  <span className={`gp-pill ${tone}`}>{status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
