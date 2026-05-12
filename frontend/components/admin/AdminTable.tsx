"use client";
import { ReactNode } from "react";

interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  width?: string;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  keyFn: (row: T) => string;
  emptyMessage?: string;
}

export function AdminTable<T>({ columns, data, keyFn, emptyMessage = "No data found." }: Props<T>) {
  if (data.length === 0) {
    return (
      <div className="glass rounded-xl p-8 text-center">
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              {columns.map((col) => (
                <th key={col.key} className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider"
                  style={{ color: "var(--text-muted)", width: col.width }}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={keyFn(row)} style={{ borderBottom: i < data.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                className="transition-colors hover:bg-white/[0.02]">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-sm" style={{ color: "var(--text-secondary)" }}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
