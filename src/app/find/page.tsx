import { Suspense } from "react";
import { FindView } from "@/components/find-view";
import { PageHead } from "@/components/page-head";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Find recipes with your ingredients", description: "Recipes matched to the ingredients in your kitchen.", path: "/find", index: false });

export default function Page() {
  return (
    <div className="wrap">
      <PageHead title="What can I cook?" />
      <Suspense fallback={<div className="min-h-[60vh]" />}><FindView /></Suspense>
    </div>
  );
}
