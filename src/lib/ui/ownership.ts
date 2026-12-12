import type { Profile, Subject } from "@/types";

/** Presentation guard only. Database ownership policies remain authoritative. */
export function canManageSubject(
  profile: Pick<Profile, "id" | "role"> | null,
  subject: Pick<Subject, "teacher_id"> | null,
): boolean {
  return (
    !!profile &&
    !!subject &&
    profile.role === "teacher" &&
    profile.id === subject.teacher_id
  );
}
