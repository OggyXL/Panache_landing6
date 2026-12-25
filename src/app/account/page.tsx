import { AccountView } from "@/components/account-view";
import { PageHead } from "@/components/page-head";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Account and sync", description: "Sign in to keep your kitchen on every device.", path: "/account", index: false });

export default function Page() {
  return (
    <div className="wrap">
      <PageHead title="Account and sync" />
      <AccountView />
    </div>
  );
}
