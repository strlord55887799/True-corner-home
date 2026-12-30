"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductPhoto({
  src,
  alt,
  priority = false,
  sizes,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes: string;
}) {
  const [natural, setNatural] = useState<number | null>(null);

  return (
    <Image
      src={src}
      alt={alt}
      width={natural ?? 700}
      height={natural ?? 700}
      sizes={sizes}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      onLoad={(event) => {
        const width = event.currentTarget.naturalWidth;
        if (width > 0) setNatural(width);
      }}
      className="h-auto max-h-full w-auto max-w-full object-contain"
      style={natural ? { maxWidth: natural, maxHeight: natural } : undefined}
    />
  );
}
