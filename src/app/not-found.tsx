import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24">
      <h1 className="text-5xl">This page is off the menu</h1>
      <p className="mt-4 max-w-md text-lg text-mute">The link may be old or mistyped. Your kitchen is still where you left it.</p>
      <div className="mt-7 flex flex-wrap gap-2">
        <Link href="/" className="btn btn-main">Start with ingredients</Link>
        <Link href="/recipes" className="btn btn-line">Browse recipes</Link>
      </div>
    </div>
  );
}
