import { EmptyState } from "@/components/dashboard/empty-state";
import { InstallButton } from "@/components/dashboard/install-button";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { getSettings } from "@/lib/api";
import { Suspense } from "react";

export const metadata = { title: "Settings" };

export default function SettingsRoute() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsPage />
    </Suspense>
  );
}

async function SettingsPage() {
  const settings = await getSettings();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1>Settings</h1>
        <p className="gp-lead">Installation and notifications for this GitHub account.</p>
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
