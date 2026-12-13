import Link from "next/link";
import { Suspense } from "react";

import { LoginForm } from "@/components/admin/auth-forms";
import { AuthFrame } from "@/components/admin/auth-frame";
import { ReasonNotice } from "@/components/admin/reason-notice";
import { admin } from "@/lib/content";
import { fieldWords } from "@/lib/admin/field-words";

export const metadata = { title: admin.login.title };

/** /admin/login: email, password and Turnstile; then the authenticator (docs/04 → "Staff sign-in"). */
export default function LoginPage() {
  const w = admin.login;
  return (
    <AuthFrame title={w.title} intro={w.intro}>
      <Suspense>
        <ReasonNotice words={{ expired: w.expired, "no-access": w.no_access, link: admin.set_password.link_invalid }} />
      </Suspense>
      <LoginForm
        words={w}
        field={fieldWords}
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_ADMIN_SITE_KEY ?? ""}
        forgotHref="/admin/forgot"
      />
      <Link href="/" className="self-center text-sm text-muted underline underline-offset-4">
        {w.back_home}
      </Link>
    </AuthFrame>
  );
}
