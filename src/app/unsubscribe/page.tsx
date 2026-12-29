import { unsubscribeByToken } from "@/lib/subscribers";

export const dynamic = "force-dynamic";
export const metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const ok = token ? await unsubscribeByToken(token) : false;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Unsubscribe</h1>
      <p className="mt-4 text-muted">
        {ok ? "You are unsubscribed from True Corner Home emails." : "That unsubscribe link is not valid."}
      </p>
    </div>
  );
}
