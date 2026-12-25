"use client";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="wrap py-24">
      <h1 className="text-5xl">Something burnt in the kitchen</h1>
      <p className="mt-4 max-w-md text-lg text-mute">This page hit a problem. Your saved ingredients and plans are safe.</p>
      <button className="btn btn-main mt-7" onClick={() => retry()}>Try again</button>
    </div>
  );
}
