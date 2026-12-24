"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Copy each table header onto its cells so mobile cards keep the column name. */
export function TableLabels() {
  const pathname = usePathname();
  useEffect(() => {
    const tables = document.querySelectorAll(".article-body table, .keyword-table table");
    tables.forEach((table) => {
      const headers = Array.from(table.querySelectorAll("thead th")).map(
        (th) => th.textContent?.trim() || "",
      );
      table.querySelectorAll("tbody tr").forEach((row) => {
        Array.from(row.children).forEach((cell, index) => {
          if (headers[index]) cell.setAttribute("data-label", headers[index]);
        });
      });
    });
  }, [pathname]);

  return null;
}
