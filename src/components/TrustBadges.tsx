import Link from "next/link";

export function TrustBadges() {
  return (
    <ul className="mt-6 grid gap-2 text-sm text-muted sm:grid-cols-3">
      <li className="rounded-2xl border border-line bg-paper px-3 py-2">Secure checkout</li>
      <li className="rounded-2xl border border-line bg-paper px-3 py-2">
        <Link href="/returns" className="underline-offset-2 hover:underline">
          30-day returns
        </Link>
      </li>
      <li className="rounded-2xl border border-line bg-paper px-3 py-2">
        <Link href="/shipping" className="underline-offset-2 hover:underline">
          Shipping details
        </Link>
      </li>
    </ul>
  );
}
