import { HomePage, homeMetadata } from "@/components/home/home-page";

export const metadata = homeMetadata("bn");

// The Bengali home page (docs/11-HOMEPAGE.md §2).
export default function Home() {
  return <HomePage lang="bn" />;
}
