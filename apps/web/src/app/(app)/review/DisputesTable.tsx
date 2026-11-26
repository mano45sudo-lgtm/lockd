"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Table, pixel, proportional, type TableColumn } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";

export type DisputeRow = {
  id: string;
  project: string;
  parties: string;
  reason: string;
  raisedBy: string;
  state: "decided" | "heard" | "waiting";
  outcome: string;
  raised: string;
  frozen: string;
};

const columns: TableColumn<DisputeRow>[] = [
  {
    key: "project",
    header: "Job",
    width: proportional(2),
    renderCell: (d) => (
      <VStack gap={0.5}>
        <Link href={`/review/${d.id}`} weight="medium" color="primary">
          {d.project}
        </Link>
        <Text type="supporting" color="secondary" maxLines={1}>
          {d.parties}
        </Text>
      </VStack>
    ),
  },
  {
    key: "reason",
    header: "Reason",
    width: proportional(2),
    renderCell: (d) => (
      <VStack gap={0.5}>
        <Text maxLines={1}>{d.reason}</Text>
        <Text type="supporting" color="secondary">
          Raised by the {d.raisedBy}
        </Text>
      </VStack>
    ),
  },
  {
    key: "state",
    header: "State",
    width: pixel(170),
    renderCell: (d) =>
      d.state === "decided" ? (
        <Badge variant="neutral" label={d.outcome} />
      ) : d.state === "heard" ? (
        <Badge variant="orange" label="Both sides heard" />
      ) : (
        <Badge variant="error" label="Awaiting reply" />
      ),
  },
  { key: "raised", header: "Raised", width: pixel(90), renderCell: (d) => <Text color="secondary">{d.raised}</Text> },
  {
    key: "frozen",
    header: "Frozen",
    width: pixel(120),
    align: "end",
    renderCell: (d) => (
      <Text weight="medium" hasTabularNumbers>
        {d.frozen}
      </Text>
    ),
  },
];

export function DisputesTable({ rows }: { rows: DisputeRow[] }) {
  return (
    <Card padding={0}>
      <Table<DisputeRow> data={rows} columns={columns} idKey="id" dividers="rows" hasHover verticalAlign="middle" />
    </Card>
  );
}
