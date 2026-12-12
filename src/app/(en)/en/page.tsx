import { HomePage, homeMetadata } from "@/components/home/home-page";

export const metadata = homeMetadata("en");

// The English home page (docs/11-HOMEPAGE.md §2).
export default function EnglishHome() {
  return <HomePage lang="en" />;
}
