import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type AdminTableColumn<T> = {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
};

export function ResponsiveTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  actions,
}: {
  caption: string;
  columns: AdminTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  actions?: (row: T) => ReactNode;
}) {
  return (
    <>
      <div className="hidden overflow-x-auto border-2 border-foreground md:block">
        <table className="w-full border-collapse text-left text-base">
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b-2 border-foreground bg-primary text-primary-foreground">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn("px-4 py-3 font-bold", column.className)}
                >
                  {column.label}
                </th>
              ))}
              {actions ? (
                <th scope="col" className="px-4 py-3 text-right font-bold">
                  Aksi
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-foreground">
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="bg-background align-top hover:bg-card">
                {columns.map((column) => (
                  <td key={column.key} className={cn("px-4 py-4", column.className)}>
                    {column.render(row)}
                  </td>
                ))}
                {actions ? (
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">{actions(row)}</div>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y-2 divide-foreground border-y-2 border-foreground md:hidden">
        {rows.map((row) => (
          <li key={getRowKey(row)} className="py-4">
            <dl className="space-y-3 text-base">
              {columns.map((column) => (
                <div key={column.key}>
                  <dt className="text-muted-foreground">{column.label}</dt>
                  <dd className="mt-0.5 min-w-0 break-words">{column.render(row)}</dd>
                </div>
              ))}
            </dl>
            {actions ? (
              <div className="mt-4 flex flex-wrap gap-2">{actions(row)}</div>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}
