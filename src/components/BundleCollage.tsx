import Image from "next/image";

export function BundleCollage({ images, alt }: { images: string[]; alt: string }) {
  const tiles = images.slice(0, 4);
  return (
    <div className={`grid h-full w-full gap-1 bg-cream ${tiles.length <= 1 ? "grid-cols-1" : "grid-cols-2"}`}>
      {tiles.map((src) => (
        <div key={src} className="relative min-h-0 bg-paper">
          <Image src={src} alt={alt} fill className="object-contain" sizes="(max-width: 768px) 50vw, 25vw" />
        </div>
      ))}
    </div>
  );
}
