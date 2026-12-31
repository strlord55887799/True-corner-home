export type ProductSeo = {
  title: string;
  description: string;
};

const overrides: Record<string, ProductSeo> = {
  "red-rectangular-table-covers": {
    title: "Red Rectangular Table Covers | True Corner Home",
    description:
      "Cover your table in red with a rectangular plastic table cover. Shop affordable party and dining supplies. Free shipping on orders of $45+.",
  },
  "stainless-steel-salad-servers": {
    title: "Stainless Steel Salad Servers | True Corner Home",
    description:
      "Serve green salads, fruit, and potato salad with stainless steel salad servers from Chef Craft. Free shipping on True Corner Home orders of $45+.",
  },
  "cleaning-track-brush-8in-cleans-sliding-doors-window-etc-cleaning-tcd": {
    title: "Window & Door Track Cleaning Brush | True Corner Home",
    description:
      "Clean sliding door and window tracks with an 8-inch track cleaning brush. Shop everyday cleaning supplies. Free shipping on orders of $45+.",
  },
  "space-saver-hangers": {
    title: "Space Saver Hangers for Closet Clothes | True Corner Home",
    description: "Make room in your closet for the new year with space saver hangers. A practical choice for apartments, dorms, and downsizing.",
  },
  "55-x-20-5-easy-assemble-10-tier-shoe-storage-rack": {
    title: "Shoe Rack, 10-Tier Tall Shoe Storage for 20 Pairs",
    description: "Organize up to 20 pairs of shoes on this easy-to-assemble 10-tier shoe rack. Measures 55 x 20.5 inches. Free shipping on orders of $45+.",
  },
  "2-pack-vacuum-space-saver-storage-bags": {
    title: "Vacuum Storage Bags, 2 Pack Space Saver Bags",
    description: "Two vacuum storage bags that cut stored items' volume by up to 75%, freeing space in your closet for the new year. Free shipping on orders of $45+.",
  },
  "2-pack-11-5-gray-foldable-fleece-cube-storage-organizer": {
    title: "Storage Cubes, 2 Pack 11.5 in Gray Foldable Fabric Bins",
    description: "Two gray foldable fleece storage cubes, 11.5 inches each, for organizing shelves and closets. Free shipping on orders of $45+.",
  },
  "3-tier-rolling-storage-and-organization-utility-cart-with-wheels-and-handles-in-assorted-colors": {
    title: "3 Tier Rolling Cart – Utility Storage Cart with Wheels",
    description: "This 3 tier rolling cart has perforated shelves, dual handles, and caster wheels. Keep your home organized with storage you can move from room to room.",
  },
  "fridgemate-24-pc-food-storage-container-set": {
    title: "Meal Prep Containers, Fridgemate 24-Piece Storage Set",
    description: "Prep for the week with the Fridgemate 24-piece food storage container set. Reusable meal prep containers with snap-tight, steam-vent lids.",
  },
  "propert-5-kg-11-lb-glass-top-digital-food-scale": {
    title: "Digital Food Scale – Propert Glass Top, 5 kg / 11 lb",
    description: "Weigh ingredients for meal prep and baking with the Propert digital food scale. Round glass top and a capacity of 5 kg / 11 lb.",
  },
  "foldable-fabric-storage-bin-with-lid-collapsible-organizer-box": {
    title: "Storage Bins with Lids – Foldable Fabric Storage Bin",
    description: "Shopping for storage bins with lids? This collapsible bamboo fabric storage bin comes with a built-in lid to keep closets and shelves tidy.",
  },
  "christmas-tree-storage-bags": {
    title: "Christmas Tree Storage Bag, 65 x 30 x 15 in Polyester",
    description: "Store your Christmas tree after the holidays in a 65 x 30 x 15 in Christmas tree storage bag made of heavy-duty, water-resistant polyester.",
  },
  "300ml-humidifier-with-clear-tank": {
    title: "Small Humidifier for Desk, 300ml Clear Tank",
    description: "Add moisture to a desk or bedside area with this small desktop humidifier. It holds 300ml, and its clear tank shows the water level.",
  },
  "shower-curtain-and-hook-set": {
    title: "Shower Curtain and Hook Set | True Corner Home",
    description: "Refresh your bathroom for the new year with a shower curtain and hook set. Shop coordinated bathroom essentials at True Corner Home.",
  },
  "electric-lint-remover-in-assorted-colors": {
    title: "Fabric Shaver – Compact Electric Lint Remover",
    description: "Remove lint, fuzz, and fabric pills from winter clothing with this compact electric fabric shaver. Also works on upholstery and other textiles.",
  },
  "neatnix-set-of-2-extendables-sock-organizer": {
    title: "Sock Organizer – Neatnix Extendable Drawer Set of 2",
    description: "Sort your socks and tidy your drawers with the Neatnix set of two extendable organizers. Shop this sock organizer set at True Corner Home.",
  },
  "3-pack-microfiber-reusable-cleaning-cloths": {
    title: "Microfiber Cloths, 3 Pack Reusable Cleaning Cloths",
    description: "Three absorbent, reusable microfiber cloths, each 11.8 x 11.8 inches, for your January cleaning across the home. Free shipping on orders of $45+.",
  },
  "3-pack-multi-color-all-purpose-scrub-sponges-set": {
    title: "Cleaning Sponges, 3 Pack All-Purpose Scrub Sponges",
    description: "Three all-purpose cleaning sponges, each 2.75 x 4.3 inches, with absorbent foam and a textured scrubbing side for dishes, countertops, and tiles.",
  },
};

export function productSeo(id: string): ProductSeo | undefined {
  return overrides[id];
}
