"use client";

import type { ReactNode } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import { AdminNavigation } from "@/components/admin/AdminNavigation";

export function AdminSectionGate({ children }: { children: ReactNode }) {
  return (
    <RequireRole roles={["Администратор"]} deniedText="Этот раздел доступен только администратору.">
      <div>
        <AdminNavigation />
        {children}
      </div>
    </RequireRole>
  );
}
