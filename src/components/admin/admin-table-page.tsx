"use client";

import { useState, type ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState, QueryBoundary } from "@/components/common/states";
import { useAdminList, type AdminList } from "@/lib/api/admin";
import { fmtDate, titleCase } from "@/lib/format";

export type Cell = (row: any) => ReactNode;

export function AdminTablePage<T>({
  title,
  description,
  kind,
  columns,
  keyOf,
}: {
  title: string;
  description: string;
  kind: AdminList;
  columns: [string, Cell][];
  keyOf: (row: T) => string;
}) {
  const [page, setPage] = useState(1);
  const query = useAdminList<T>(kind, page);
  return (
    <>
      <PageHeader title={title} description={description} />
      <QueryBoundary
        query={query}
        isEmpty={query.data?.items.length === 0}
        empty={<EmptyState title="Nothing here yet" />}
      >
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>{columns.map(([label]) => <TableHead key={label}>{label}</TableHead>)}</TableRow>
            </TableHeader>
            <TableBody>
              {query.data?.items.map((row) => (
                <TableRow key={keyOf(row)}>
                  {columns.map(([label, render]) => <TableCell key={label}>{render(row)}</TableCell>)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <Pagination pagination={query.data?.pagination} onPage={setPage} />
      </QueryBoundary>
    </>
  );
}

export const dateCell = (key: string) => (row: any) => <span className="text-muted-foreground">{fmtDate(row[key])}</span>;
export const textCell = (key: string) => (row: any) => String(row[key] ?? "-");
export const badgeCell = (key: string) => (row: any) => titleCase(String(row[key] ?? "-"));
