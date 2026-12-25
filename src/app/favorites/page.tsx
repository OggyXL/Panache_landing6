import { FavoritesView } from "@/components/favorites-view";
import { PageHead } from "@/components/page-head";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Saved recipes", description: "The recipes you saved.", path: "/favorites", index: false });

export default function Page() {
  return (
    <div className="wrap">
      <PageHead title="Saved recipes" />
      <FavoritesView />
    </div>
  );
}
