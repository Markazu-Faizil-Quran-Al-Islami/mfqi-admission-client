import { DepartmentsPage } from "@/components/site/pages/departments";
import { pageMetadata } from "@/components/site/site-page";

export const metadata = pageMetadata("bn", "departments");

// The Bengali departments page (docs/plans/site-pages.md §2).
export default function Page() {
  return <DepartmentsPage lang="bn" />;
}
