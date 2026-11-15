import { MobileStage } from "@/components/stage/mobile-stage";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Children",
  description: "Little pieces for ages 2 to 8, hanging from a mobile that turns by itself. Spin it and choose one.",
  path: "/children",
});

export default function ChildrenPage() {
  return <MobileStage />;
}
