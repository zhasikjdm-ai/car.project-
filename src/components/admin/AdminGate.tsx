"use client";

import { RequireRole } from "@/components/auth/RequireRole";
import { AdminPanel } from "@/components/admin/AdminPanel";
import { DemoNotice } from "@/components/ui/ui";
import { isAdmin } from "@/lib/auth";

export function AdminGate() {
  return (
    <RequireRole
      roles={["Модератор", "Администратор"]}
      deniedText="Панель управления доступна только модераторам и администраторам."
    >
      {(user) => (
        <div className="space-y-6">
          <DemoNotice>
            Вы вошли как «{user.role}».{" "}
            {isAdmin(user.role)
              ? "Доступны модерация, справочник автомобилей и управление ролями."
              : "Вам доступна только модерация отзывов и жалоб."}{" "}
            Демо-режим: действия сбрасываются при обновлении страницы.
          </DemoNotice>
          <AdminPanel role={user.role} />
        </div>
      )}
    </RequireRole>
  );
}
