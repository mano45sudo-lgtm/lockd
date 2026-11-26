"use client";

import { useRouter } from "next/navigation";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Table, pixel, proportional, type TableColumn } from "@astryxdesign/core/Table";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Text } from "@astryxdesign/core/Text";
import { FilePlus2 } from "lucide-react";
import { StatusBadge } from "@/components/lockd/kit";

export type JobRow = {
  id: string;
  project: string;
  client: string;
  stage: string | null;
  status: string;
  next: string;
  due: string;
  amount: string;
};

type Views = { value: string; label: string; count: number }[];

const columns: TableColumn<JobRow>[] = [
  {
    key: "project",
    header: "Job",
    width: proportional(2),
    renderCell: (j) => (
      <VStack gap={0.5}>
        <Link href={`/jobs/${j.id}`} weight="medium" color="primary">
          {j.project}
        </Link>
        <Text type="supporting" color="secondary" maxLines={1}>
          {j.client}
          {j.stage && ` · ${j.stage}`}
        </Text>
      </VStack>
    ),
  },
  { key: "status", header: "Status", width: pixel(170), renderCell: (j) => <StatusBadge status={j.status} /> },
  {
    key: "next",
    header: "Next",
    width: proportional(1.5),
    renderCell: (j) => (
      <Text color="secondary" maxLines={1}>
        {j.next}
      </Text>
    ),
  },
  {
    key: "due",
    header: "Due",
    width: pixel(90),
    renderCell: (j) => (
      <Text color="secondary" hasTabularNumbers>
        {j.due}
      </Text>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    width: pixel(120),
    align: "end",
    renderCell: (j) => (
      <Text weight="medium" hasTabularNumbers>
        {j.amount}
      </Text>
    ),
  },
];

/** The jobs list: view tabs (as links, so the view is in the URL) and one row per job. */
export function JobsTable({ rows, view, views, hasAny }: { rows: JobRow[]; view: string; views: Views; hasAny: boolean }) {
  const router = useRouter();
  return (
    <Card padding={0}>
      <VStack gap={0}>
        <HStack paddingInline={4} paddingBlockStart={2}>
          <TabList value={view} onChange={(v) => router.push(v === "all" ? "/app" : `/app?view=${v}`, { scroll: false })} hasDivider overflow="scroll">
            {views.map((v) => (
              <Tab key={v.value} value={v.value} label={v.label} endContent={<Text color="secondary" hasTabularNumbers>{v.count}</Text>} />
            ))}
          </TabList>
        </HStack>
        {rows.length === 0 ? (
          <VStack paddingBlock={10} paddingInline={4}>
            <EmptyState
              icon={<FilePlus2 size={24} />}
              title={hasAny ? "Nothing here" : "No jobs yet"}
              description={hasAny ? "No jobs match this view." : "Send your first quote. Your client locks the money by UPI before you start."}
              actions={!hasAny && <Button label="Create a quote" variant="primary" href="/quotes/new" />}
            />
          </VStack>
        ) : (
          <Table<JobRow> data={rows} columns={columns} idKey="id" dividers="rows" hasHover verticalAlign="middle" />
        )}
      </VStack>
    </Card>
  );
}
