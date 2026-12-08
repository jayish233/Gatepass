import { EmptyState } from "@/components/dashboard/empty-state";
import { InstallButton } from "@/components/dashboard/install-button";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { getSettings } from "@/lib/api";
import { assertReady, readView } from "@/lib/view";
import { Suspense } from "react";

export const metadata = { title: "Settings" };

export default function SettingsRoute({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsPage searchParams={searchParams} />
    </Suspense>
  );
}

async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const view = await readView(searchParams);
  assertReady(view);
  const settings = await getSettings(view);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1>Settings</h1>
        <p className="gp-lead">Installation, notifications, and the fail threshold for new repositories.</p>
      </div>
      {settings ? (
        <SettingsForm settings={settings} />
      ) : (
        <EmptyState
          message="Gatepass is not installed on a GitHub account yet."
          action={<InstallButton />}
        />
      )}
    </div>
  );
}
