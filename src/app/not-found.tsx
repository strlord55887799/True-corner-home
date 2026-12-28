import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-serif text-4xl text-forest">Page not found</h1>
      <p className="mt-3 text-muted">That page is not in the shop.</p>
      <Link href="/" className="mt-6 inline-block text-forest underline">
        Back home
      </Link>
    </div>
  );
}
