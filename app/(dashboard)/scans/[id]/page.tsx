import { FlokScan } from "@/components/gatepass/scan-detail";
import { FindingsList } from "@/components/dashboard/findings-list";
import { PageSkeleton } from "@/components/dashboard/page-skeleton";
import { RescanButton } from "@/components/dashboard/rescan-button";
import { CheckStatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getScan } from "@/lib/api";
import { formatWhen, shortSha } from "@/lib/format";
import { OctagonX } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return { title: `Scan ${id}` };
}

export default function ScanRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ScanPage params={params} />
    </Suspense>
  );
}

async function ScanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === "scan_flok") return <FlokScan />;
  const detail = await getScan(id);
  if (!detail) notFound();
  const { scan, repo, findings, log } = detail;
  const failing = scan.status === "done" && scan.blockerCount > 0;
  const files = [...new Set(findings.map((finding) => finding.file))];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl leading-8 font-semibold">
            <Link href={`/repos/${repo.fullName}`} className="hover:underline">
              {repo.fullName}
            </Link>
          </h1>
          <p className="font-mono text-[13px] text-muted-foreground">
            {scan.ref} · {shortSha(scan.sha)} · {formatWhen(scan.startedAt)}
          </p>
          <CheckStatusBadge status={scan.status} failing={failing} />
        </div>
        <RescanButton repoFullName={repo.fullName} />
      </div>
      {scan.status === "running" || scan.status === "queued" ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm">Scanning {scan.ref}…</p>
          <Progress value={40} aria-label="Scan in progress" className="animate-pulse" />
        </div>
      ) : null}
      {scan.blockerCount > 0 ? (
        <Alert variant="destructive">
          <OctagonX />
          <AlertTitle>
            {scan.blockerCount} {scan.blockerCount === 1 ? "blocker" : "blockers"} will fail this check
          </AlertTitle>
          <AlertDescription>
            The fail threshold for this repo is {repo.failThreshold}.
          </AlertDescription>
        </Alert>
      ) : null}
      <Tabs defaultValue="findings">
        <TabsList>
          <TabsTrigger value="findings">Findings</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="log">Log</TabsTrigger>
        </TabsList>
        <TabsContent value="findings" className="pt-4">
          <FindingsList findings={findings} />
        </TabsContent>
        <TabsContent value="files" className="pt-4">
          {files.length === 0 ? (
            <p className="text-sm text-muted-foreground">No files in this scan yet.</p>
          ) : (
            <ul className="flex flex-col gap-2 font-mono text-[13px]">
              {files.map((file) => (
                <li key={file}>{file}</li>
              ))}
            </ul>
          )}
        </TabsContent>
        <TabsContent value="log" className="pt-4">
          <ol className="flex flex-col gap-2 font-mono text-[13px] leading-5">
            {log.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </TabsContent>
      </Tabs>
    </div>
  );
}
