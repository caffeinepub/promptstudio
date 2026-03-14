export const PRODUCT_TYPES = [
  "Earrings",
  "Jhumka",
  "Necklace",
  "Bracelet",
  "Ring",
  "Watch",
  "Perfume",
  "Shoes",
  "Bag",
  "Clothing",
  "Sunglasses",
  "Skincare",
  "Makeup",
  "Hair product",
  "Bottle",
  "Candle",
  "Electronics",
  "Phone",
  "Laptop",
  "Home decor",
  "Lamp",
  "Chair",
  "Food product",
  "Drink",
  "Cosmetics",
  "Other",
];

export const PHOTOGRAPHY_STYLE_GROUPS: { label: string; options: string[] }[] =
  [
    {
      label: "Pinterest & Instagram Styles",
      options: [
        "Pinterest aesthetic",
        "Instagram luxury brand",
        "Instagram boutique style",
        "Soft influencer aesthetic",
        "Modern Instagram brand shot",
        "Beauty influencer style",
        "Minimal influencer aesthetic",
        "Trendy aesthetic shot",
        "Soft pastel Instagram style",
        "Clean social media product shot",
      ],
    },
    {
      label: "Luxury & High-End Styles",
      options: [
        "Luxury studio photography",
        "High-end commercial advertising",
        "Premium jewelry photography",
        "Luxury fashion campaign",
        "Luxury magazine style",
        "Black luxury aesthetic",
        "Gold luxury aesthetic",
        "Premium brand catalog shot",
        "Luxury boutique display",
        "Luxury marble product photography",
      ],
    },
    {
      label: "Minimal & Clean Styles",
      options: [
        "Minimal white background",
        "Minimal aesthetic photography",
        "Clean catalog product shot",
        "Apple-style minimal product shot",
        "Modern clean aesthetic",
        "Minimal Scandinavian aesthetic",
        "Neutral aesthetic product photo",
        "Beige minimal aesthetic",
        "Soft minimal studio lighting",
        "Ultra clean e-commerce product shot",
      ],
    },
    {
      label: "Fashion & Editorial Styles",
      options: [
        "High fashion editorial",
        "Vogue magazine style",
        "Fashion campaign photography",
        "Runway inspired shot",
        "Street fashion editorial",
        "Fashion influencer style",
        "Luxury model campaign",
        "Bold fashion photography",
        "Modern fashion catalog shot",
        "Designer brand photography",
      ],
    },
    {
      label: "Natural & Lifestyle Styles",
      options: [
        "Natural lifestyle photography",
        "Morning sunlight lifestyle shot",
        "Golden hour lifestyle aesthetic",
        "Home aesthetic lifestyle shot",
        "Outdoor lifestyle product shot",
        "Beach lifestyle aesthetic",
        "Nature inspired photography",
        "Natural organic aesthetic",
        "Cozy lifestyle setup",
        "Relaxed casual product photography",
      ],
    },
    {
      label: "Moody & Dramatic Styles",
      options: [
        "Dark moody photography",
        "Cinematic dramatic lighting",
        "Shadow heavy photography",
        "High contrast photography",
        "Deep shadow aesthetic",
        "Mystery product photography",
        "Film noir inspired style",
        "Dramatic spotlight product shot",
        "Luxury dark aesthetic",
        "Bold contrast studio shot",
      ],
    },
    {
      label: "Flat Lay & Table Styles",
      options: [
        "Flat lay photography",
        "Pinterest flat lay",
        "Styled flat lay composition",
        "Minimal table flat lay",
        "Creative product flat lay",
        "Fashion flat lay setup",
        "Food style flat lay",
        "Clean desktop flat lay",
        "Luxury accessories flat lay",
        "Minimal product arrangement",
      ],
    },
    {
      label: "Background & Texture Styles",
      options: [
        "Marble background photography",
        "Wood texture product shot",
        "Concrete texture background",
        "Glass reflection surface",
        "Luxury fabric background",
        "Silk cloth aesthetic",
        "Stone background",
        "Luxury velvet background",
        "Minimal pastel background",
        "Elegant blurred background",
      ],
    },
    {
      label: "Lighting Styles",
      options: [
        "Soft natural lighting",
        "Sun kissed lighting",
        "Golden hour sunlight",
        "Studio lighting",
        "High key lighting",
        "Low key lighting",
        "Backlit glow lighting",
        "Cinematic lighting",
        "Dramatic spotlight",
        "Luxury spotlight lighting",
        "Window light aesthetic",
        "Neon glow lighting",
        "Warm soft lighting",
        "Cool tone lighting",
        "Fashion runway lighting",
      ],
    },
    {
      label: "Creative & Modern Styles",
      options: [
        "Floating product photography",
        "Water splash product shot",
        "Reflection photography",
        "3D product display",
        "Abstract modern aesthetic",
        "Gradient background style",
        "Holographic aesthetic",
        "Futuristic product shot",
        "Digital art inspired photography",
        "Creative concept photography",
      ],
    },
    {
      label: "Beauty & Cosmetic Styles",
      options: [
        "Luxury skincare photography",
        "Makeup brand campaign",
        "Beauty influencer style",
        "Clean cosmetic product shot",
        "Elegant feminine aesthetic",
        "Luxury perfume photography",
        "Spa aesthetic photography",
        "Self-care product aesthetic",
        "Beauty flat lay style",
        "Soft beauty lighting",
      ],
    },
    {
      label: "Jewelry Specific Styles",
      options: [
        "Luxury jewelry photography",
        "Elegant jewelry close-up",
        "High-end diamond lighting",
        "Minimal jewelry showcase",
        "Fashion jewelry editorial",
        "Gold jewelry aesthetic",
        "Luxury bracelet photography",
        "Premium necklace display",
        "Elegant ring macro shot",
        "Jewelry boutique display",
      ],
    },
  ];

export const PRESENTATION_OPTIONS = [
  "Indian female model",
  "Hand holding product",
  "Neck close up",
  "Ear close up",
  "Wrist shot",
  "Flat lay table",
  "Product on marble surface",
  "Product on wooden surface",
  "Product floating",
  "Product on luxury box",
  "Model wearing product",
  "Lifestyle usage",
  "Macro close-up",
  "Shelf display",
  "Bathroom aesthetic setup",
];

export const LIGHTING_OPTIONS = [
  "Soft natural light",
  "Sun kissed golden light",
  "Studio lighting",
  "Dramatic shadow lighting",
  "High key lighting",
  "Low key lighting",
  "Golden hour sunlight",
  "Window light",
  "Backlight glow",
  "Luxury spotlight",
  "Neon lighting",
  "Cinematic lighting",
];

export const BACKGROUND_OPTIONS = [
  "Luxury marble",
  "Minimal white",
  "Soft pastel",
  "Neutral beige",
  "Wooden texture",
  "Luxury black background",
  "Nature background",
  "Beach background",
  "Fabric aesthetic",
  "Elegant blurred background",
  "Concrete texture",
  "Glass surface",
  "Bathroom aesthetic",
  "Kitchen aesthetic",
  "Boutique display",
];

const ENHANCEMENTS = [
  "bokeh background",
  "fine grain texture",
  "editorial quality",
  "award-winning photography",
  "hyperrealistic details",
  "studio-grade finish",
  "magazine quality",
  "brand campaign style",
];

function pickRandom<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function generatePrompt({
  productName,
  productType,
  style,
  presentation,
  lighting,
  background,
}: {
  productName: string;
  productType: string;
  style: string;
  presentation: string;
  lighting: string;
  background: string;
}): string {
  const extras = pickRandom(ENHANCEMENTS, 2).join(", ");
  const namepart = productName.trim() ? ` called '${productName.trim()}'` : "";
  return `Ultra realistic ${style} product photography of a ${productType}${namepart}, ${presentation}, ${lighting}, ${background}, shallow depth of field, high-end fashion photography, ultra detailed, professional advertising style, 4K resolution, ${extras}, ultra realistic, professional product photography, high detail, cinematic lighting, luxury aesthetic.`;
}
