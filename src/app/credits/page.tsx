import { PageHead } from "@/components/page-head";
import { recipes } from "@/data/recipes";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Photo credits", description: "Photographers and licences for the food photos on BachatRasoi.", path: "/credits", index: false });

export default function Page() {
  return (
    <div className="wrap">
      <PageHead title="Photo credits" intro="Our recipe photos come from Wikimedia Commons, thanks to the people below. We cropped and resized them. Photos under a ShareAlike licence stay under that licence." />
      <ul className="max-w-3xl divide-y divide-line">
        {recipes.map((r) => (
          <li key={r.slug} className="py-3">
            <span className="font-semibold">{r.name}</span>: <a className="underline" href={r.image.source} rel="noopener">photo by {r.image.author}</a>, {r.image.licenseUrl ? <a className="underline" href={r.image.licenseUrl} rel="license noopener">{r.image.license}</a> : r.image.license}
          </li>
        ))}
      </ul>
    </div>
  );
}
