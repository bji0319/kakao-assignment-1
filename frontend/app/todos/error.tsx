"use client";

export default function Error({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <main className="min-h-screen bg-zinc-50 px-5 py-8 text-zinc-950">
      <div className="mx-auto grid w-full max-w-xl gap-4 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-normal">
          Todo page failed to load
        </h1>
        <p className="text-zinc-600">Please try loading the page again.</p>
        <button
          type="button"
          onClick={() => unstable_retry()}
          className="h-11 rounded-md bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Retry
        </button>
      </div>
    </main>
  );
}
