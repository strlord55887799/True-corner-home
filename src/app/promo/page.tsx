import { headers } from "next/headers";
import { PromoForm } from "@/components/PromoForm";
import { OwnerLoginForm } from "@/components/OwnerLoginForm";
import { getOwner, grokIdentityEnabled } from "@/lib/owner";
import { listActiveSubscribers } from "@/lib/subscribers";

export const dynamic = "force-dynamic";
export const metadata = { title: "Promo email", robots: { index: false, follow: false } };

export default async function PromoPage() {
  const owner = await getOwner(await headers());
  if (!owner) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-serif text-4xl text-forest">Promo email</h1>
        <p className="mt-4 text-muted">This page is for the shop owner.</p>
        {grokIdentityEnabled() ? null : <OwnerLoginForm />}
      </div>
    );
  }
  const subscribers = await listActiveSubscribers();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Weekly promo email</h1>
      <p className="mt-2 text-sm text-muted">
        {subscribers.length} active subscriber{subscribers.length === 1 ? "" : "s"}. Nothing is sent until you press Send.
      </p>
      <PromoForm />
    </div>
  );
}
