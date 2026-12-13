import Link from "next/link";

import { ForgotForm } from "@/components/admin/auth-forms";
import { AuthFrame } from "@/components/admin/auth-frame";
import { fieldWords } from "@/lib/admin/field-words";
import { admin } from "@/lib/content";

export const metadata = { title: admin.forgot.title };

/** /admin/forgot: the reset link by email; the same answer whether or not the address exists. */
export default function ForgotPage() {
  const w = admin.forgot;
  return (
    <AuthFrame title={w.title} intro={w.intro}>
      <ForgotForm words={w} emailLabel={admin.login.email} field={fieldWords} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_ADMIN_SITE_KEY ?? ""} />
      <Link href="/admin/login" className="self-center text-md font-semibold text-primary underline underline-offset-4">
        {w.back}
      </Link>
    </AuthFrame>
  );
}
