import { defaultPlayerIdField, type PlayerIdField } from "@/lib/id-field";

export const defaultPackImage = "/products/product-pack-coupon-blue-cards.png";

export type Pack = {
  id: string;
  name: string;
  amount: number;
  price: number;
  listPrice: number;
  salePrice: number | null;
  image: string;
};

export type GameBanner = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type Game = {
  slug: string;
  name: string;
  mark: string;
  publisher: string;
  unit: string;
  blurb: string;
  image: string;
  card: string;
  banner?: GameBanner;
  idField: PlayerIdField | null;
  packs: Pack[];
};

export type Slide = {
  id: string;
  image: string;
  alt: string;
};

export const nav = [
  { href: "/", label: "หน้าแรก", icon: "home" },
  { href: "/topup", label: "เติมเกม", icon: "gamepad" },
  { href: "/promotions", label: "โปรโมชั่น", icon: "tag" },
  { href: "/how-to", label: "วิธีเติมเกม", icon: "book" },
  { href: "/contact", label: "ติดต่อเรา", icon: "headset" },
] as const;

export const features = [
  { image: "/icons/icon-feature-bolt-neon.png", title: "เติมง่าย", text: "ใช้เวลาไม่นาน" },
  { image: "/icons/icon-feature-shield-neon.png", title: "ปลอดภัย 100%", text: "ข้อมูลไม่รั่วไหล" },
  { image: "/icons/icon-feature-price-tag-neon.png", title: "ราคาคุ้มค่า", text: "ไม่บวกเพิ่ม" },
  { image: "/icons/icon-feature-headset-neon.png", title: "แอดมินดูแล", text: "ตลอด 24 ชั่วโมง" },
] as const;

export const slides: Slide[] = [
  {
    id: "garena",
    image: "/banner/banner-hero-garena-fire-warrior.png",
    alt: "Infinity Topup Center บริการเติมเกมออนไลน์ เติมเกมในเครือ Garena เติมง่าย รวดเร็ว ปลอดภัย 100%",
  },
];

const ladder = [
  { amount: 11, price: 12 },
  { amount: 24, price: 22 },
  { amount: 60, price: 54 },
  { amount: 110, price: 95 },
  { amount: 185, price: 155 },
  { amount: 370, price: 310 },
  { amount: 620, price: 510 },
  { amount: 1240, price: 1000 },
] as const;

function packsFor(slug: string, unit: string, images: Partial<Record<number, string>> = {}): Pack[] {
  return ladder.map((tier) => ({
    id: `${slug}-${tier.amount}`,
    name: `${new Intl.NumberFormat("th-TH").format(tier.amount)} ${unit}`,
    amount: tier.amount,
    price: tier.price,
    listPrice: tier.price,
    salePrice: null,
    image: images[tier.amount] ?? defaultPackImage,
  }));
}

type GameSource = Omit<Game, "packs" | "idField"> & {
  packImages?: Partial<Record<number, string>>;
};

const gameList: GameSource[] = [
  {
    slug: "rov",
    name: "RoV",
    mark: "ROV",
    publisher: "Garena",
    unit: "คูปอง",
    blurb: "คูปอง RoV เข้าไอดีภายใน 3 นาทีหลังยืนยันยอด",
    image: "/games/game-card-rov.jpg",
    card: "/games/game-card-rov.png",
    banner: {
      src: "/banner/banner-topup-rov-coupon-fire-warrior.png",
      width: 2192,
      height: 257,
      alt: "เติมคูปอง RoV เติมง่าย รวดเร็ว ปลอดภัย 100%",
    },
  },
  {
    slug: "free-fire",
    name: "Free Fire",
    mark: "FREE FIRE",
    publisher: "Garena",
    unit: "เพชร",
    blurb: "เพชร Free Fire ราคาแพ็กคือราคาที่จ่าย ไม่บวกเพิ่ม",
    image: "/games/game-card-free-fire.jpg",
    card: "/games/game-card-free-fire.png",
  },
  {
    slug: "roblox",
    name: "Roblox",
    mark: "ROBLOX",
    publisher: "Roblox",
    unit: "Robux",
    blurb: "Robux ราคาบนแพ็กคือราคาที่จ่าย",
    image: "/games/game-card-roblox.jpg",
    card: "/games/game-card-roblox.png",
  },
  {
    slug: "pubg-mobile",
    name: "PUBG MOBILE",
    mark: "PUBG MOBILE",
    publisher: "Krafton",
    unit: "UC",
    blurb: "UC เข้าไอดีภายใน 3 นาทีหลังยืนยันยอด",
    image: "/games/game-card-pubg-mobile.jpg",
    card: "/games/game-card-pubg-mobile.png",
  },
  {
    slug: "mobile-legends",
    name: "Mobile Legends",
    mark: "MOBILE LEGENDS",
    publisher: "Moonton",
    unit: "เพชร",
    blurb: "เพชร Mobile Legends เข้าไอดีภายใน 3 นาที",
    image: "/games/game-card-mobile-legends.jpg",
    card: "/games/game-card-mobile-legends.png",
  },
  {
    slug: "efootball",
    name: "eFootball",
    mark: "eFOOTBALL",
    publisher: "Konami",
    unit: "เหรียญ",
    blurb: "เหรียญ eFootball ราคาแพ็กคือราคาที่จ่าย",
    image: "/games/game-card-efootball.jpg",
    card: "/games/game-card-efootball.png",
  },
  {
    slug: "fc-mobile",
    name: "FC Mobile",
    mark: "FC MOBILE",
    publisher: "EA",
    unit: "Points",
    blurb: "FC Points ราคาแพ็กคือราคาที่จ่าย",
    image: "/games/game-card-fc-mobile.jpg",
    card: "/games/game-card-fc-mobile.png",
  },
  {
    slug: "cod-mobile",
    name: "Call of Duty: Mobile",
    mark: "CALL OF DUTY",
    publisher: "Activision",
    unit: "CP",
    blurb: "CP เข้าไอดีภายใน 3 นาทีหลังยืนยันยอด",
    image: "/games/game-card-cod-mobile.jpg",
    card: "/games/game-card-cod-mobile.png",
  },
  {
    slug: "delta-force",
    name: "Delta Force",
    mark: "DELTA FORCE",
    publisher: "TiMi",
    unit: "คอยน์",
    blurb: "เดลต้าคอยน์ ราคาแพ็กไม่บวกเพิ่ม",
    image: "/games/game-card-delta-force.jpg",
    card: "/games/game-card-delta-force.png",
  },
  {
    slug: "genshin-impact",
    name: "Genshin Impact",
    mark: "GENSHIN IMPACT",
    publisher: "HoYoverse",
    unit: "คริสตัล",
    blurb: "คริสตัล Genesis ราคาแพ็กไม่บวกเพิ่ม",
    image: "/games/game-card-genshin-impact.jpg",
    card: "/games/game-card-genshin-impact.png",
  },
];

export const games: Game[] = gameList.map(({ packImages, ...game }) => ({
  ...game,
  idField: defaultPlayerIdField,
  packs: packsFor(game.slug, game.unit, packImages),
}));

export const steps = [
  {
    n: "01",
    title: "เลือกเกมและแพ็ก",
    text: "เปิดหน้าเติมเกม เลือกได้ครั้งละ 1 แพ็ก แล้วปรับจำนวนได้ในรายการสั่งซื้อ",
  },
  {
    n: "02",
    title: "กรอกชื่อและ Open ID",
    text: "คัดลอก Open ID หรือ UID จากโปรไฟล์ในเกม เป็นตัวเลขเท่านั้น",
  },
  {
    n: "03",
    title: "ยืนยัน แล้วรอเข้าไอดี",
    text: "หลังยืนยันยอด แอดมินเติมเข้าไอดีภายใน 3 นาที",
  },
] as const;

export function baht(amount: number) {
  return `${new Intl.NumberFormat("th-TH").format(amount)} บาท`;
}

export function bahtMark(amount: number, digits: 0 | 2 = 0) {
  const formatted = new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
  return `฿ ${formatted}`;
}

export function findGame(slug: string) {
  return games.find((game) => game.slug === slug);
}
