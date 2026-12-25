import { PlannerView } from "@/components/planner-view";
import { PageHead } from "@/components/page-head";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Weekly meal planner", description: "Plan breakfast, lunch and dinner for the week and get a shopping list.", path: "/planner", index: false });

export default function Page() {
  return (
    <div className="wrap">
      <PageHead title="Weekly planner" intro="Fill the week, swap what you like, and shop only for what is missing." />
      <PlannerView />
    </div>
  );
}
