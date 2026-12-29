export type CategoryPage = {
  name: string;
  category: string | null;
  subcategory: string | null;
  path: string;
  title: string;
  description: string;
  h1: string;
  copy: string[];
};

export const categoryPages = [
  {
    name: "Shop all",
    category: null,
    subcategory: null,
    path: "/shop",
    title: "Shop All Home Goods Online | True Corner Home",
    description: "Browse affordable kitchen, decor, storage, cleaning, bath, hardware, lighting, and outdoor goods. Free shipping on orders of $45+.",
    h1: "Shop all home goods",
    copy: [
      "Shop affordable home goods for the kitchen, storage, cleaning, bath, decor, and everyday projects.",
      "Free shipping on orders of $45 or more. Unused items can be returned within 30 days of delivery.",
    ],
  },
  {
    name: "Kitchen & Dining",
    category: "Kitchen & Dining",
    subcategory: null,
    path: "/shop/kitchen-dining",
    title: "Kitchen & Dining Essentials | True Corner Home",
    description: "Shop affordable kitchen utensils, storage containers, mugs, and serving pieces. Free shipping on orders of $45+.",
    h1: "Kitchen & Dining",
    copy: [
      "Shop utensils, bakeware, food storage, mugs, and serving pieces for everyday cooking and dining.",
      "Most kitchen items are priced for everyday use, and orders of $45 or more ship free.",
    ],
  },
  {
    name: "Hardware & Tools",
    category: "Hardware & Tools",
    subcategory: null,
    path: "/shop/hardware-tools",
    title: "Household Hardware & Tools | True Corner Home",
    description: "Shop household hardware and tools: screwdrivers, tape measures, tape, glue, picture hangers, and flashlights.",
    h1: "Hardware & Tools",
    copy: [
      "Shop household tools, tape, glue, picture hangers, and small hardware for everyday fixes.",
      "Most items cost under $10.",
    ],
  },
  {
    name: "Home Decor",
    category: "Home Decor",
    subcategory: null,
    path: "/shop/home-decor",
    title: "Affordable Home Decor | True Corner Home",
    description: "Shop affordable home decor: wall stickers, glass vases, flameless candles, faux plants, and holiday accents.",
    h1: "Home Decor",
    copy: [
      "Shop wall stickers, vases, flameless candles, faux plants, and small tabletop accents.",
      "Many pieces cost under $10.",
    ],
  },
  {
    name: "Storage & Organization",
    category: "Storage & Organization",
    subcategory: null,
    path: "/shop/storage-organization",
    title: "Home Storage & Organization | True Corner Home",
    description: "Shop foldable bins, shoe racks, coat racks, and storage baskets. Free shipping on orders of $45+.",
    h1: "Storage & Organization",
    copy: [
      "Shop shoe racks, coat racks, foldable bins, baskets, and closet storage.",
      "Free shipping on orders of $45 or more.",
    ],
  },
  {
    name: "Cleaning",
    category: "Cleaning",
    subcategory: null,
    path: "/shop/cleaning",
    title: "Cleaning Supplies & Brushes | True Corner Home",
    description: "Shop cleaning brushes, cloths, mops, and everyday supplies. Free shipping on orders of $45+.",
    h1: "Cleaning Supplies",
    copy: [
      "Shop dusters, mops, brooms, cloths, sponges, and everyday cleaning supplies.",
      "Free shipping on orders of $45 or more.",
    ],
  },
  {
    name: "Outdoor & Garden",
    category: "Outdoor & Garden",
    subcategory: null,
    path: "/shop/outdoor-garden",
    title: "Outdoor & Garden Supplies | True Corner Home",
    description: "Shop hand garden tools, gloves, planters, solar lights, and patio gear.",
    h1: "Outdoor & Garden",
    copy: [
      "Shop garden tools, planters, solar lights, gloves, and patio pieces.",
      "Browse by subcategory to find tools, planters, lighting, or decor.",
    ],
  },
  {
    name: "Seasonal",
    category: "Seasonal",
    subcategory: null,
    path: "/shop/seasonal",
    title: "Seasonal Decorations | True Corner Home",
    description: "Shop seasonal decorations for Halloween, Christmas, Easter, Hanukkah, and Valentine's Day.",
    h1: "Seasonal Decorations",
    copy: [
      "Shop decorations for Halloween, Christmas, Easter, Hanukkah, and Valentine's Day.",
      "Use the holiday filters to browse one season at a time.",
    ],
  },
  {
    name: "Lighting",
    category: "Lighting",
    subcategory: null,
    path: "/shop/lighting",
    title: "LED Lights, Lamps & Night Lights | True Corner Home",
    description: "Shop LED night lights, lamps, string lights, lanterns, desk lamps, and bulbs.",
    h1: "Lighting",
    copy: [
      "Shop night lights, lamps, string lights, lanterns, and replacement bulbs.",
      "Check each listing for battery, USB, plug-in, or solar power.",
    ],
  },
  {
    name: "Bath",
    category: "Bath",
    subcategory: null,
    path: "/shop/bath",
    title: "Bath & Bedding Accessories | True Corner Home",
    description: "Shop bath sponges, shower curtains, organizers, rugs, washcloths, blankets, and bedding.",
    h1: "Bath",
    copy: [
      "Shop bath sponges, shower accessories, rugs, washcloths, blankets, and bedding.",
      "Many bath items cost under $10.",
    ],
  },
  {
    name: "Laundry",
    category: "Laundry",
    subcategory: null,
    path: "/shop/laundry",
    title: "Laundry Supplies & Accessories | True Corner Home",
    description: "Shop lint removers, mesh wash bags, clothespins, drying racks, and laundry bags.",
    h1: "Laundry Supplies",
    copy: [
      "Shop lint removers, mesh wash bags, clothespins, drying racks, and laundry bags.",
      "Most laundry supplies cost under $10.",
    ],
  },
  {
    name: "Floor & Wall Care",
    category: "Floor & Wall Care",
    subcategory: null,
    path: "/shop/floor-wall-care",
    title: "Floor & Wall Care | True Corner Home",
    description: "Shop felt furniture pads and floor care supplies for wood and laminate floors.",
    h1: "Floor & Wall Care",
    copy: [
      "Shop felt furniture pads and floor care supplies for wood and laminate floors.",
      "See Cleaning for mops, brooms, and the Floor Care bundle.",
    ],
  },
  {
    name: "Bundles",
    category: "Bundles",
    subcategory: null,
    path: "/shop/bundles",
    title: "Home Storage & Cleaning Bundles | True Corner Home",
    description: "Shop ready-made bundles and save compared with buying each item separately.",
    h1: "Bundles",
    copy: [
      "Bundles group related products into one kit at a lower price than buying the items separately.",
      "Each bundle page lists what is included. Orders of $45 or more ship free.",
    ],
  },
  {
    name: "Halloween",
    category: "Seasonal",
    subcategory: "Halloween",
    path: "/shop/seasonal/halloween",
    title: "Halloween Decorations | True Corner Home",
    description: "Shop Halloween decorations: hanging decor, signs, door banners, yard stakes, and inflatables.",
    h1: "Halloween Decorations",
    copy: [
      "Shop Halloween decorations for walls, tables, doors, and the yard.",
      "Several Día de Muertos designs are included.",
    ],
  },
  {
    name: "Christmas",
    category: "Seasonal",
    subcategory: "Christmas",
    path: "/shop/seasonal/christmas",
    title: "Christmas Decor & Storage | True Corner Home",
    description: "Shop Christmas decorations and storage bags for trees and wreaths.",
    h1: "Christmas Decorations",
    copy: [
      "Shop Christmas decorations, ornaments, and storage bags for trees and wreaths.",
      "More Christmas decor is in Home Decor.",
    ],
  },
  {
    name: "Easter",
    category: "Seasonal",
    subcategory: "Easter",
    path: "/shop/seasonal/easter",
    title: "Easter Eggs & Decor | True Corner Home",
    description: "Shop plastic Easter eggs for hunts, baskets, and crafts.",
    h1: "Easter Eggs",
    copy: [
      "Shop plastic Easter eggs in several sizes and pack counts.",
      "Use them for hunts, baskets, and crafts.",
    ],
  },
  {
    name: "Hanukkah",
    category: "Seasonal",
    subcategory: "Hanukkah",
    path: "/shop/seasonal/hanukkah",
    title: "Hanukkah Decorations | True Corner Home",
    description: "Shop Hanukkah decorations, paper cut-outs, and a holiday tablecloth.",
    h1: "Hanukkah Decorations",
    copy: [
      "Shop Hanukkah hanging plaques, paper cut-outs, and a holiday tablecloth.",
      "Combine a few pieces for a simple holiday table.",
    ],
  },
  {
    name: "Valentine's",
    category: "Seasonal",
    subcategory: "Valentine's",
    path: "/shop/seasonal/valentines",
    title: "Valentine's Day Gifts & Decor | True Corner Home",
    description: "Shop Valentine's Day gifts and decor, including plush puppies with red ribbons.",
    h1: "Valentine's Day",
    copy: [
      "Shop Valentine's Day gifts and small home decor.",
      "See Home Decor and Lighting for more small accents.",
    ],
  },
  {
    name: "Garden Tools",
    category: "Outdoor & Garden",
    subcategory: "Garden Tools",
    path: "/shop/outdoor-garden/garden-tools",
    title: "Hand Garden Tools | True Corner Home",
    description: "Shop hand garden tools: cultivators, rakes, weeders, shovels, and mini tool sets.",
    h1: "Garden Tools",
    copy: [
      "Shop hand cultivators, rakes, weeders, trowels, and small garden tool sets.",
      "Pair them with gloves and planters from Outdoor & Garden.",
    ],
  },
  {
    name: "Planters & Garden Pots",
    category: "Outdoor & Garden",
    subcategory: "Planters & Garden Pots",
    path: "/shop/outdoor-garden/planters-garden-pots",
    title: "Planters & Garden Pots | True Corner Home",
    description: "Shop metal pots, hanging planters, grow pots, peat pots, and decorative planters.",
    h1: "Planters & Garden Pots",
    copy: [
      "Shop planters and pots for real plants or ready-made greenery.",
      "See Home Decor for more faux plants and flowers.",
    ],
  },
  {
    name: "Outdoor Lighting",
    category: "Outdoor & Garden",
    subcategory: "Outdoor Lighting",
    path: "/shop/outdoor-garden/outdoor-lighting",
    title: "Solar Outdoor Lights | True Corner Home",
    description: "Shop solar garden lights, lanterns, string lights, and solar statues.",
    h1: "Outdoor Lighting",
    copy: [
      "Shop solar garden lights, lanterns, string lights, and solar statues.",
      "Place solar lights where they get direct sun during the day.",
    ],
  },
  {
    name: "Garden Gloves & Kneeling Pads",
    category: "Outdoor & Garden",
    subcategory: "Garden Gloves & Kneeling Pads",
    path: "/shop/outdoor-garden/garden-gloves-kneeling-pads",
    title: "Garden Gloves & Kneeling Pads | True Corner Home",
    description: "Shop garden gloves and kneeling pads for planting and weeding.",
    h1: "Garden Gloves & Kneeling Pads",
    copy: [
      "Shop garden gloves and kneeling pads for planting, weeding, and potting.",
      "Pair them with hand garden tools.",
    ],
  },
  {
    name: "Garden & Yard Décor",
    category: "Outdoor & Garden",
    subcategory: "Garden & Yard Décor",
    path: "/shop/outdoor-garden/garden-yard-decor",
    title: "Garden & Yard Decor | True Corner Home",
    description: "Shop bird feeders, garden stakes, statue planters, thermometers, and yard decor.",
    h1: "Garden & Yard Décor",
    copy: [
      "Shop bird feeders, garden stakes, statue planters, and outdoor thermometers.",
      "See Outdoor Lighting for solar garden lights.",
    ],
  },
  {
    name: "Patio & Picnic",
    category: "Outdoor & Garden",
    subcategory: "Patio & Picnic",
    path: "/shop/outdoor-garden/patio-picnic",
    title: "Patio & Picnic Gear | True Corner Home",
    description: "Shop picnic blankets, a hammock, tailgate chairs, and a sun shade canopy.",
    h1: "Patio & Picnic",
    copy: [
      "Shop picnic blankets, a hammock, folding chairs, and a sun shade canopy.",
      "Check each listing for size and what is included.",
    ],
  },
  {
    name: "Hoses & Watering",
    category: "Outdoor & Garden",
    subcategory: "Hoses & Watering",
    path: "/shop/outdoor-garden/hoses-watering",
    title: "Garden Accents & Watering | True Corner Home",
    description: "Shop a solar garden gnome with a watering-can light, plus planters and garden tools.",
    h1: "Hoses & Watering",
    copy: [
      "This group includes a solar garden gnome with a watering-can light.",
      "See Planters and Garden Tools for more garden care items.",
    ],
  },
  {
    name: "Bed & Bath",
    category: "Bath",
    subcategory: "Bed & Bath",
    path: "/shop/bath/bed-bath",
    title: "Bed & Bath Essentials | True Corner Home",
    description: "Shop pillowcases, mattress covers, blankets, washcloths, robes, and bath mats.",
    h1: "Bed & Bath",
    copy: [
      "Shop pillowcases, mattress covers, blankets, washcloths, and bath mats.",
      "See Bath & Shower for more shower accessories.",
    ],
  },
  {
    name: "Bath & Shower",
    category: "Bath",
    subcategory: "Bath & Shower",
    path: "/shop/bath/bath-shower",
    title: "Bath & Shower Accessories | True Corner Home",
    description: "Shop bath sponges, loofahs, shower caps, bath pillows, organizers, and shower curtains.",
    h1: "Bath & Shower",
    copy: [
      "Shop bath sponges, loofahs, shower caps, bath pillows, and shower storage.",
      "Many of these accessories cost under $10.",
    ],
  },
] as CategoryPage[];

export const shopPage = categoryPages.find((page) => page.path === "/shop")!;

export function categoryPageByPath(path: string): CategoryPage | undefined {
  return categoryPages.find((page) => page.path === path);
}

export function categoryPath(category?: string | null, subcategory?: string | null): string {
  if (!category || category === "All") return "/shop";
  if (category === "Tools") return "/shop/hardware-tools";
  const match = categoryPages.find(
    (page) => page.category === category && (page.subcategory || "") === (subcategory || ""),
  );
  return match?.path ?? "/shop";
}

export function categoryFromSlug(slug: string, subslug?: string): CategoryPage | undefined {
  const path = subslug ? `/shop/${slug}/${subslug}` : `/shop/${slug}`;
  return categoryPageByPath(path);
}
