"use client";

import { useEffect, useState } from "react";
import { holidayNoteActive } from "@/lib/seasonal-copy";

export function HolidayNote({ deliveryEstimate }: { deliveryEstimate?: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(holidayNoteActive());
  }, []);

  if (!show) return null;
  return (
    <p className="mt-2 text-sm text-muted">
      {deliveryEstimate ? "This item is" : "Orders are"} typically delivered in {deliveryEstimate ?? "3–7 business days"}. We can&apos;t guarantee delivery before New Year&apos;s Eve.
    </p>
  );
}
