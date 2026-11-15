import { LooksView } from "@/components/looks/looks-view";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Looks",
  description: "Six whole outfits from KINFOLD, put together for you. Scroll to watch each one get dressed, and buy the whole look for less.",
  path: "/looks",
});

export default function LooksPage() {
  return <LooksView />;
}
