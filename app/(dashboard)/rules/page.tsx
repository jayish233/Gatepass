import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { RulesBoard } from "@/components/gatepass/rules-board";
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
  await searchParams;
  return <RulesBoard />;
}
