import { HomePage, homeMetadata } from "@/components/home/home-page";

export const metadata = homeMetadata("ar");

// The Arabic home page, right to left (docs/11-HOMEPAGE.md §2).
export default function ArabicHome() {
  return <HomePage lang="ar" />;
}
