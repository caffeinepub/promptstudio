export interface AnalysisResult {
  productType: string;
  color: string;
  material: string;
  category: string;
  style: string;
  confidence: number;
  suggestedPrompt: string;
}

interface ColorData {
  r: number;
  g: number;
  b: number;
  colorName: string;
  brightness: number;
  saturation: number;
}

export function extractDominantColor(canvas: HTMLCanvasElement): ColorData {
  const ctx = canvas.getContext("2d");
  if (!ctx)
    return {
      r: 128,
      g: 128,
      b: 128,
      colorName: "multicolor",
      brightness: 0.5,
      saturation: 0,
    };

  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (let i = 0; i < data.length; i += 40) {
    rSum += data[i];
    gSum += data[i + 1];
    bSum += data[i + 2];
    count++;
  }

  if (count === 0)
    return {
      r: 128,
      g: 128,
      b: 128,
      colorName: "multicolor",
      brightness: 0.5,
      saturation: 0,
    };

  const r = Math.round(rSum / count);
  const g = Math.round(gSum / count);
  const b = Math.round(bSum / count);

  const rN = r / 255;
  const gN = g / 255;
  const bN = b / 255;
  const max = Math.max(rN, gN, bN);
  const min = Math.min(rN, gN, bN);
  const l = (max + min) / 2;
  const s =
    max === min
      ? 0
      : l > 0.5
        ? (max - min) / (2 - max - min)
        : (max - min) / (max + min);
  let h = 0;
  if (max !== min) {
    if (max === rN) h = ((gN - bN) / (max - min) + (gN < bN ? 6 : 0)) / 6;
    else if (max === gN) h = ((bN - rN) / (max - min) + 2) / 6;
    else h = ((rN - gN) / (max - min) + 4) / 6;
  }
  const hDeg = Math.round(h * 360);

  let colorName = "multicolor";
  if (l < 0.15) colorName = "black";
  else if (l > 0.85) colorName = "white";
  else if (s < 0.1) colorName = l > 0.5 ? "silver" : "charcoal";
  else if (hDeg >= 30 && hDeg <= 60 && s > 0.3 && l > 0.4 && l < 0.75)
    colorName = "gold";
  else if (hDeg >= 15 && hDeg < 30) colorName = "brown";
  else if (hDeg >= 0 && hDeg < 15) colorName = "red";
  else if (hDeg >= 330 && hDeg <= 360) colorName = "red";
  else if (hDeg >= 300 && hDeg < 330) colorName = "pink";
  else if (hDeg >= 240 && hDeg < 300) colorName = "purple";
  else if (hDeg >= 180 && hDeg < 240) colorName = "blue";
  else if (hDeg >= 60 && hDeg < 180) colorName = "green";
  else if (hDeg >= 20 && hDeg < 30 && l > 0.7) colorName = "beige";

  return { r, g, b, colorName, brightness: l, saturation: s };
}

export function guessProductFromHints(
  filename: string,
  colorData: ColorData,
): Omit<AnalysisResult, "suggestedPrompt"> {
  const name = filename.toLowerCase();
  // Base confidence is 0.6 so color analysis alone is enough to succeed.
  // Filename keyword match boosts it further.
  let confidence = 0.6;
  let productType = "";
  let category = "fashion";
  let style = "minimal";

  // Keyword matching on filename
  if (/ear|jhumka|earring|stud|hoop/.test(name)) {
    productType = "Earrings";
    confidence = 0.95;
  } else if (/neck|necklace|chain|pendant/.test(name)) {
    productType = "Necklace";
    confidence = 0.95;
  } else if (/ring/.test(name)) {
    productType = "Ring";
    confidence = 0.95;
  } else if (/bracelet|bangle/.test(name)) {
    productType = "Bracelet";
    confidence = 0.95;
  } else if (/watch/.test(name)) {
    productType = "Watch";
    confidence = 0.95;
  } else if (/bag|purse|handbag|clutch/.test(name)) {
    productType = "Bag";
    confidence = 0.9;
  } else if (/shoe|sandal|heel|boot|footwear/.test(name)) {
    productType = "Shoes";
    confidence = 0.9;
  } else if (/perfume|fragrance|cologne|attar/.test(name)) {
    productType = "Perfume";
    confidence = 0.9;
  } else if (
    /lip|gloss|mascara|cosmetic|lipstick|blush|foundation/.test(name)
  ) {
    productType = "Cosmetics";
    confidence = 0.9;
  } else if (/bottle|flask/.test(name)) {
    productType = "Bottle";
    confidence = 0.85;
  } else if (/lamp|candle|decor|vase|frame/.test(name)) {
    productType = "Home decor";
    confidence = 0.85;
  } else if (/phone|laptop|device|gadget/.test(name)) {
    productType = "Electronics";
    confidence = 0.85;
  } else if (/cloth|shirt|dress|kurta|saree|top|skirt/.test(name)) {
    productType = "Clothing";
    confidence = 0.85;
  }

  // Color-based material inference
  let material = "mixed";
  const { colorName, brightness, saturation } = colorData;

  if (colorName === "gold") {
    material = "gold";
    category = "jewelry";
    style = "luxury";
    if (!productType) productType = "Jewelry";
  } else if (colorName === "silver" || colorName === "charcoal") {
    material = "silver";
    category = "jewelry";
    style = "minimal";
    if (!productType) productType = "Jewelry";
  } else if (colorName === "brown" || colorName === "beige") {
    material = "leather";
    category = "fashion";
    style = "vintage";
    if (!productType) productType = "Fashion accessory";
  } else if (colorName === "white") {
    material = "fabric";
    style = "minimal";
    if (!productType) {
      productType = brightness > 0.85 ? "Beauty product" : "Fashion item";
    }
  } else if (colorName === "black") {
    style = "luxury";
    if (!productType) productType = "Luxury product";
  } else if (colorName === "red" || colorName === "pink") {
    style = "bold";
    if (!productType)
      productType = saturation > 0.5 ? "Cosmetics" : "Fashion item";
    if (colorName === "red") category = "beauty";
  } else if (colorName === "blue" || colorName === "purple") {
    style = "modern";
    if (!productType) productType = "Lifestyle product";
  } else if (colorName === "green") {
    style = "natural";
    if (!productType) productType = "Lifestyle product";
  } else {
    if (!productType) productType = "Product";
  }

  // Category override based on product type
  if (
    ["Earrings", "Necklace", "Ring", "Bracelet", "Watch", "Jewelry"].includes(
      productType,
    )
  ) {
    category = "jewelry";
    if (material === "mixed")
      material = colorName === "gold" ? "gold" : "silver";
  } else if (
    ["Bag", "Shoes", "Clothing", "Fashion item", "Fashion accessory"].includes(
      productType,
    )
  ) {
    category = "fashion";
  } else if (["Cosmetics", "Perfume", "Beauty product"].includes(productType)) {
    category = "beauty";
  } else if (["Home decor", "Lamp", "Candle"].includes(productType)) {
    category = "home decor";
  } else if (["Electronics"].includes(productType)) {
    category = "electronics";
    style = "modern";
  }

  return {
    productType,
    color: colorName,
    material,
    category,
    style,
    confidence: Math.min(confidence, 1),
  };
}

export function generateAIPrompt(result: AnalysisResult): string {
  const { productType, color, material, style } = result;
  const lType = productType.toLowerCase();

  if (/earring|jhumka/i.test(lType)) {
    return `Ultra realistic luxury product photography of ${color} ${lType}, worn by a beautiful Indian female model, ear close-up shot, sun kissed golden lighting, marble background, shallow depth of field, high-end jewelry advertising photography, cinematic lighting, ultra detailed, 4K.`;
  }
  if (/necklace|chain|pendant/i.test(lType)) {
    return `Ultra realistic luxury product photography of ${color} ${material} ${lType}, worn by a beautiful Indian female model, neck close-up, soft natural lighting, luxury marble background, shallow depth of field, high-end jewelry advertising photography, cinematic lighting, ultra detailed, 4K.`;
  }
  if (/ring/i.test(lType)) {
    return `Ultra realistic luxury product photography of ${color} ${material} ${lType}, elegant hand close-up, studio lighting with soft highlights, marble surface, shallow depth of field, fine jewelry photography, ultra detailed, 4K.`;
  }
  if (/watch/i.test(lType)) {
    return `Ultra realistic luxury product photography of ${color} ${material} ${lType}, wrist close-up on a male model, dramatic studio lighting, dark marble background, shallow depth of field, high-end watch advertising photography, cinematic lighting, ultra detailed, 4K.`;
  }
  if (/perfume|fragrance/i.test(lType)) {
    return `Ultra realistic ${style} product photography of ${color} glass ${lType} bottle, luxury marble surface, soft diffused lighting with bokeh, elegant blurred background, beauty and fragrance advertising photography, ultra detailed, 4K.`;
  }
  if (/cosmetic|lipstick|lip|mascara|makeup/i.test(lType)) {
    return `Ultra realistic luxury beauty product photography of ${color} ${lType}, flat lay on marble surface, soft natural lighting, beauty influencer aesthetic, elegant feminine composition, ultra detailed, 4K.`;
  }
  if (/bag|purse/i.test(lType)) {
    return `Ultra realistic luxury fashion product photography of ${color} ${material} ${lType}, editorial setup, clean background, soft natural lighting, high-end fashion campaign style, shallow depth of field, ultra detailed, 4K.`;
  }
  if (/shoe|sandal/i.test(lType)) {
    return `Ultra realistic ${style} product photography of ${color} ${lType}, placed on a clean minimal surface, overhead or side angle, soft studio lighting, elegant fashion editorial style, ultra detailed, 4K.`;
  }
  if (/jewelry/i.test(lType)) {
    return `Ultra realistic luxury product photography of ${color} ${material} jewelry piece, elegant close-up shot, soft studio lighting with warm highlights, marble background, shallow depth of field, high-end jewelry advertising photography, cinematic lighting, ultra detailed, 4K.`;
  }
  if (/beauty|cosmetic/i.test(lType)) {
    return `Ultra realistic ${style} beauty product photography of ${color} ${lType}, flat lay composition on marble surface, soft natural lighting, bokeh background, beauty editorial aesthetic, ultra detailed, 4K.`;
  }
  if (/fashion|clothing|accessory/i.test(lType)) {
    return `Ultra realistic ${style} fashion product photography of ${color} ${material} ${lType}, editorial styled setup, clean neutral background, soft natural lighting, high-end fashion campaign aesthetic, shallow depth of field, ultra detailed, 4K.`;
  }
  if (/luxury/i.test(lType)) {
    return `Ultra realistic luxury product photography of ${color} ${material} product, opulent editorial setup, dramatic studio lighting, dark marble background, shallow depth of field, premium advertising photography, cinematic lighting, ultra detailed, 4K.`;
  }
  if (/lifestyle/i.test(lType)) {
    return `Ultra realistic ${style} lifestyle product photography of ${color} product, modern minimal setup, soft natural lighting, clean neutral background, shallow depth of field, contemporary editorial aesthetic, ultra detailed, 4K.`;
  }

  // Generic fallback
  const presentationMap: Record<string, string> = {
    jewelry: "elegant close-up, worn by a beautiful model",
    fashion: "editorial styled setup",
    beauty: "flat lay on a marble surface",
    "home decor": "styled interior setup",
    electronics: "clean minimal surface display",
  };
  const presentation =
    presentationMap[result.category] || "elegant product display";

  return `Ultra realistic ${style} product photography of ${color} ${material} ${lType}, ${presentation}, soft natural lighting, luxury marble background, shallow depth of field, professional advertising photography, cinematic lighting, ultra detailed, 4K.`;
}

export async function analyzeImage(file: File): Promise<AnalysisResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 200 / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas not supported");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const colorData = extractDominantColor(canvas);
        const partial = guessProductFromHints(file.name, colorData);
        const result: AnalysisResult = {
          ...partial,
          suggestedPrompt: "",
        };
        result.suggestedPrompt = generateAIPrompt(result);

        URL.revokeObjectURL(url);
        resolve(result);
      } catch (e) {
        URL.revokeObjectURL(url);
        reject(e);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };

    img.src = url;
  });
}
