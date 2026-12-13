import { Suspense } from "react";

import { SetPasswordForm } from "@/components/admin/auth-forms";
import { AuthFrame } from "@/components/admin/auth-frame";
import { Spinner } from "@/components/ui/spinner";
import { fieldWords } from "@/lib/admin/field-words";
import { leave, signedIn } from "@/lib/admin/guard";
import { admin } from "@/lib/content";

export const metadata = { title: admin.set_password.title };

async function Gate() {
  // Opened from the invitation or reset link (/admin/auth/confirm signs the person in first).
  const s = await signedIn();
  if (!s) await leave(null, "link");
  return <SetPasswordForm words={admin.set_password} field={fieldWords} />;
}

/** /admin/set-password: a new member's first password, or a new one after a reset. */
export default function SetPasswordPage() {
  const w = admin.set_password;
  return (
    <AuthFrame title={w.title} intro={w.intro}>
      <Suspense fallback={<Spinner />}>
        <Gate />
      </Suspense>
    </AuthFrame>
  );
}
