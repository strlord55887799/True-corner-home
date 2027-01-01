import { grokIdentityEnabled } from "@/lib/owner";
import { OwnerLoginForm } from "@/components/OwnerLoginForm";

export function ReviewModeratorLogin() {
  return (
    <>
      <p className="mt-4">This page is for the store owner.</p>
      {grokIdentityEnabled() ? null : <OwnerLoginForm />}
    </>
  );
}
