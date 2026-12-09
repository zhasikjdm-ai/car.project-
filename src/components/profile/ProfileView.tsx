"use client";

import Link from "next/link";
import { RequireRole } from "@/components/auth/RequireRole";
import { ProfileForm } from "@/components/forms/ProfileForm";
import { Badge } from "@/components/ui/ui";
import { canModerate } from "@/lib/auth";

export function ProfileView() {
  return (
    <RequireRole>
      {(user) => (
        <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-ink text-xl font-bold text-white" aria-hidden="true">
              {user.name[0]}
            </span>
            <div>
              <h2 className="text-xl font-bold">{user.name}</h2>
              <Badge>{user.role}</Badge>
            </div>
          </div>
          {canModerate(user.role) && (
            <Link href="/admin" className="mt-5 inline-flex rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-2">
              Панель управления
            </Link>
          )}
          <div className="mt-7 border-t border-line pt-6">
            <h3 className="mb-4 font-semibold">Личные данные</h3>
            <ProfileForm key={user.id} name={user.name} email={user.email} />
          </div>
        </div>
      )}
    </RequireRole>
  );
}
