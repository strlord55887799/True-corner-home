"use client";

import { useEffect, useState } from "react";
import { discountHint } from "@/lib/seasonal-copy";

export function DiscountHint() {
  const [text, setText] = useState(() => discountHint());

  useEffect(() => {
    setText(discountHint());
  }, []);

  return <p className="mt-2 text-xs text-muted">{text}</p>;
}
