const exactModelPhotos: Record<string, string> = {
  "toyota/camry/xv70": "Toyota Camry (XV70) IMG 1999.jpg",
  "toyota/corolla/e210": "Toyota Corolla (E210) sedan IMG 0378.jpg",
  "kia/rio/fb": "Kia Rio 2017 (Russia).jpg",
  "kia/sportage/nq5": "Kia Sportage (NQ5) 1X7A0328.jpg",
  "volkswagen/polo/mk6-sedan": "Russian-made Volkswagen Polo Sedan 01.jpg",
  "volkswagen/tiguan/ii": "Volkswagen Tiguan II 1.4 TSI Comfortline Ruby Red 01.jpg",
  "bmw/3-series/g20": "BMW G20 IMG 2005.jpg",
  "lada/vesta/sedan": "2020 Lada Vesta red front.jpg",
};

const commonPages: Record<string, string> = {
  "toyota/camry/xv70": "Toyota_Camry_(XV70)_IMG_1999.jpg",
  "toyota/corolla/e210": "Toyota_Corolla_(E210)_sedan_IMG_0378.jpg",
  "kia/rio/fb": "Kia_Rio_2017_(Russia).jpg",
  "kia/sportage/nq5": "Kia_Sportage_(NQ5)_1X7A0328.jpg",
  "volkswagen/polo/mk6-sedan": "Russian-made_Volkswagen_Polo_Sedan_01.jpg",
  "volkswagen/tiguan/ii": "Volkswagen_Tiguan_II_1.4_TSI_Comfortline_Ruby_Red_01.jpg",
  "bmw/3-series/g20": "BMW_G20_IMG_2005.jpg",
  "lada/vesta/sedan": "2020_Lada_Vesta_red_front.jpg",
};

const credits: Record<string, { author: string; license: string }> = {
  "toyota/camry/xv70": { author: "Alexander Migl", license: "CC BY-SA 4.0" },
  "toyota/corolla/e210": { author: "Alexander Migl", license: "CC BY-SA 4.0" },
  "kia/rio/fb": { author: "Milhouse35", license: "CC BY-SA 4.0" },
  "kia/sportage/nq5": { author: "Alexander Migl", license: "CC BY-SA 4.0" },
  "volkswagen/polo/mk6-sedan": { author: "Underlying lk", license: "CC BY-SA 4.0" },
  "volkswagen/tiguan/ii": { author: "Ethan Llamas", license: "CC BY-SA 4.0" },
  "bmw/3-series/g20": { author: "Alexander Migl", license: "CC BY-SA 4.0" },
  "lada/vesta/sedan": { author: "Throwawayacc222", license: "CC0" },
};

const filePage = (key: string) =>
  `https://commons.wikimedia.org/wiki/File:${commonPages[key] ?? ""}`;

export function carPhoto(key: string) {
  const filename = exactModelPhotos[key];
  return filename
    ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=1200`
    : `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent("Toyota Camry (XV70) IMG 1999.jpg")}?width=1200`;
}

export function carPhotoCredit(key: string) { return filePage(key); }
export function carPhotoAttribution(key: string) {
  const credit = credits[key];
  return { ...credit, href: filePage(key) };
}
