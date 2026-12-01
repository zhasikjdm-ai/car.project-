"use client";

import { RequireRole } from "@/components/auth/RequireRole";
import { ReviewForm } from "@/components/forms/ReviewForm";
import { isAdmin } from "@/lib/auth";
import type { Review } from "@/lib/data";

export function ReviewEditGuard({ review }: { review: Review }) {
  return (
    <RequireRole
      allow={(u) => isAdmin(u.role) || u.name === review.author}
      deniedText="Редактировать отзыв могут только его автор и администратор."
    >
      <ReviewForm mode="edit" initial={review} />
    </RequireRole>
  );
}
