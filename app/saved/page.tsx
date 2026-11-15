import { SavedView } from "@/components/saved/saved-view";
import { createMetadata } from "@/lib/metadata";

// A personal list kept in the visitor's browser, so search engines are asked to skip it.
export const metadata = createMetadata({
  title: "Saved",
  description: "The pieces you set aside, hanging on a rail of their own.",
  path: "/saved",
  noIndex: true,
});

export default function SavedPage() {
  return <SavedView />;
}
