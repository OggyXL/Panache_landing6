import { PantryView } from "@/components/pantry-view";
import { PageHead } from "@/components/page-head";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "My kitchen", description: "The ingredients you have and what to use first.", path: "/pantry", index: false });

export default function Page() {
  return (
    <div className="wrap">
      <PageHead title="My kitchen" intro="What you have, and what to use first." />
      <PantryView />
    </div>
  );
}
