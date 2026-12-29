import { money, store } from "@/lib/catalog";

export function AnnouncementBar() {
  return (
    <div className="bg-forest px-4 py-2 text-center text-sm text-paper">
      Free shipping on orders of {money(store.freeShippingOver)} or more.
    </div>
  );
}
