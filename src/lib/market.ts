import { z } from "zod";
import { fields, example, blank, type Values } from "./profit";

export const platforms = {
  general: {
    name: "ทั่วไป",
    path: "/",
    extra: "ค่าธรรมเนียมอื่น",
    source: "",
    hint: "ตั้งค่าธรรมเนียมตามใบสรุปยอดจริงของร้าน",
  },
  shopee: {
    name: "Shopee",
    path: "/shopee/",
    extra: "ค่าโปรแกรมส่งเสริมการขาย",
    source: "https://seller.shopee.co.th/edu/home",
    hint: "รวมค่าคอมมิชชันและค่าธุรกรรมในช่องหลัก แล้วเพิ่มค่าโปรแกรมที่ร้านเข้าร่วมเฉพาะส่วนที่ยังไม่ได้รวม",
  },
  lazada: {
    name: "Lazada",
    path: "/lazada/",
    extra: "ค่าบริการแคมเปญ",
    source: "https://university.lazada.co.th/",
    hint: "ตรวจค่าคอมมิชชันและค่ารับชำระเงิน แยกค่าบริการแคมเปญออกจากช่องหลักเพื่อทดลองเปิดหรือปิดต้นทุนส่วนนี้",
  },
  tiktok: {
    name: "TikTok Shop",
    path: "/tiktok-shop/",
    extra: "ค่านายหน้า Affiliate",
    source: "https://seller-th.tiktok.com/university/home",
    hint: "ใส่ค่าธรรมเนียมร้านในช่องหลักและเพิ่มค่านายหน้าครีเอเตอร์สำหรับออเดอร์ Affiliate เท่านั้น",
  },
};
export type Market = keyof typeof platforms;
export const channels = ["shopee", "lazada", "tiktok"] as const;
export const markets: Market[] = ["general", ...channels];
export const money = (n: number) =>
  (n / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export const productSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1).max(70),
  market: z.enum(["general", ...channels]),
  values: fields,
});
export type Product = z.infer<typeof productSchema>;
const itemsKey = "kidkamrai:items";
export class UnreadableProducts extends Error {}
function readItems() {
  const raw = localStorage.getItem(itemsKey);
  let records: unknown[];
  try {
    records = z.array(z.unknown()).parse(JSON.parse(raw ?? "[]"));
  } catch {
    throw new UnreadableProducts();
  }
  const valid: Product[] = [];
  const invalid: unknown[] = [];
  for (const record of records) {
    const result = productSchema.safeParse(record);
    if (result.success) valid.push(result.data);
    else invalid.push(record);
  }
  return { valid, invalid };
}
export function products(): Product[] {
  return readItems().valid;
}
export function productLibrary() {
  const { valid, invalid } = readItems();
  return { items: valid, skipped: invalid.length };
}
export function exportLibrary() {
  const data = localStorage.getItem(itemsKey);
  if (!data) return;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([data], { type: "application/json" }),
  );
  link.download = "kidkamrai-products-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
export function resetUnreadableLibrary() {
  try {
    readItems();
  } catch (error) {
    if (!(error instanceof UnreadableProducts)) throw error;
    localStorage.removeItem(itemsKey);
  }
}
export function store(items: Product[]) {
  // Keep unrecognized entries intact when saving or deleting another item.
  const { invalid } = readItems();
  localStorage.setItem(itemsKey, JSON.stringify([...items, ...invalid]));
}
const key = "kidkamrai:v1";
const feeSchema = fields.pick({ percent: true, fixed: true, commission: true });

function parseRecord<T>(raw: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    return schema.parse(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

export function readMarket(market: Market): Values {
  const raw = localStorage.getItem(key);
  const last = raw === null ? example : parseRecord(raw, fields, blank);
  const saved = localStorage.getItem(`${key}:${market}`);
  const fallback = feeSchema.parse(market === "general" ? last : blank);
  const fees =
    saved === null ? fallback : parseRecord(saved, feeSchema, fallback);
  return {
    ...last,
    ...fees,
    commission: market === "general" ? "" : fees.commission,
  };
}
export function writeMarket(market: Market, values: Values) {
  // The shared record stores the general fees for compatibility with v1.
  // Never copy a demo 15% rate into a new seller's unrelated draft.
  const general =
    market === "general"
      ? values
      : localStorage.getItem(key) === null
        ? blank
        : readMarket("general");
  const shared = { ...values, ...feeSchema.parse(general), commission: "" };
  localStorage.setItem(key, JSON.stringify(shared));
  if (market === "general") {
    localStorage.removeItem(`${key}:general`);
  } else {
    localStorage.setItem(
      `${key}:${market}`,
      JSON.stringify(feeSchema.parse(values)),
    );
  }
}

// A history navigation can restore an old React tree without remounting it.
export function watchSavedData(
  type: "draft" | "products",
  refresh: () => void,
) {
  function onPageShow(event: PageTransitionEvent) {
    if (event.persisted) refresh();
  }
  function onStorage(event: StorageEvent) {
    if (
      event.key === null ||
      (type === "products" ? event.key === itemsKey : event.key.startsWith(key))
    )
      refresh();
  }
  window.addEventListener("pageshow", onPageShow);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("pageshow", onPageShow);
    window.removeEventListener("storage", onStorage);
  };
}
