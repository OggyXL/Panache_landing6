import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Privacy", description: "What BachatRasoi stores, where it is kept and how to delete it.", path: "/privacy" });

const SECTIONS = [
  ["Without an account", ["Your ingredients, favorites, meal plan and cooking history are stored only in your browser. They are not sent to us.", "Clearing your browser data deletes them."]],
  ["With an account", ["If you sign in with Google, we receive your name, email address and profile picture link. We never see your password.", "We store those details with your kitchen, favorites, plan and history so that they appear on your other devices. We also keep the network address and browser type of each sign-in, to protect your account.", "We do not sell this information or use it for advertising."]],
  ["Cookies", ["We set a cookie only when you sign in, to keep you signed in. There are no advertising cookies."]],
  ["Deleting your data", ["You can download or delete everything from the account page. Deleting your account removes your record from our database straight away. Backups at our database provider expire on their own schedule."]],
  ["Shared links", ["A link made with \"Share this list\" contains the ingredients in it. Anyone with the link can see them."]],
] as const;

export default function Page() {
  return (
    <div className="wrap">
      <PageHead title="Privacy" intro="The short version: your kitchen is yours, and you can use everything here without telling us who you are." />
      <div className="max-w-2xl space-y-9 text-lg">
        {SECTIONS.map(([heading, body]) => (
          <section key={heading}>
            <h2 className="text-2xl">{heading}</h2>
            {body.map((p) => <p key={p} className="mt-3">{p}</p>)}
          </section>
        ))}
        <Link href="/account" className="btn btn-main text-base">Go to account</Link>
      </div>
    </div>
  );
}
