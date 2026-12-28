import { paymentsMode } from "@/lib/payments";

export function DemoBanner() {
  if (paymentsMode() !== "demo") return null;
  return (
    <div className="bg-clay px-4 py-2 text-center text-sm text-paper">
      Demo checkout is on. Orders are recorded for the shop owner, and no card is charged until Stripe is connected.
    </div>
  );
}
