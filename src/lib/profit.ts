import { z } from "zod";

export function normalizeInput(value: string) {
  const digits = value
    .trim()
    .replace(/[๐-๙]/g, (digit) =>
      String(digit.charCodeAt(0) - "๐".charCodeAt(0)),
    );
  if (/^\d{1,3}(,\d{3})+(\.\d{0,2})?$/.test(digits))
    return digits.replaceAll(",", "");
  return digits.replace(",", ".");
}

// Round exact ties without first converting the ratio to a floating point
// percentage (e.g. 3 satang / 40 baht = 0.075%).
export function formatMargin(profit: number, price: number) {
  if (!price) return "—";
  const scaled = Math.abs(profit) * 10000;
  const whole = Math.floor(scaled / price);
  const hundredths = whole + (2 * (scaled % price) >= price ? 1 : 0);
  if (profit && !hundredths) return profit < 0 ? "> -0.01%" : "< 0.01%";
  return `${profit < 0 ? "-" : ""}${(hundredths / 100).toFixed(2)}%`;
}

const amount = z.string().regex(/^\d{0,8}(?:\.\d{0,2})?$/);
export const fields = z.object({
  price: amount,
  cost: amount,
  packing: amount,
  ads: amount,
  shipping: amount.default(""),
  other: amount.default(""),
  percent: z.string().regex(/^\d{0,3}(?:\.\d{0,2})?$/),
  commission: z
    .string()
    .regex(/^\d{0,3}(?:\.\d{0,2})?$/)
    .default(""),
  fixed: amount,
  target: amount,
});
export type Values = z.infer<typeof fields>;
export const example: Values = {
  price: "200",
  cost: "90",
  packing: "10",
  ads: "20",
  shipping: "",
  other: "",
  percent: "15",
  commission: "",
  fixed: "0",
  target: "50",
};
export const blank: Values = {
  price: "",
  cost: "",
  packing: "",
  ads: "",
  shipping: "",
  other: "",
  percent: "",
  commission: "",
  fixed: "",
  target: "",
};

// Parse decimal digits directly into satang (or hundredths of a percent).
function units(value: string) {
  const [whole, fraction = ""] = value.split(".");
  return Number(whole + fraction.padEnd(2, "0"));
}

export function calculate(input: Values) {
  const price = units(input.price);
  const cost = units(input.cost);
  const extra =
    units(input.packing) +
    units(input.ads) +
    units(input.shipping) +
    units(input.other);
  const rate = units(input.percent) + units(input.commission);
  const fixed = units(input.fixed);
  // Round the percentage fee half up once. All products stay below 2^53.
  const fee = Math.floor((price * rate + 5000) / 10000) + fixed;
  const profit = price - cost - extra - fee;
  const margin = price ? (profit * 100) / price : null;
  const priceFor = (target: number) =>
    rate >= 10000
      ? null
      : Math.ceil(((target + cost + extra + fixed) * 10000) / (10000 - rate));
  const suggested = priceFor(units(input.target));
  const breakEven = priceFor(0);
  return {
    price,
    cost,
    extra,
    fee,
    fixed,
    profit,
    margin,
    suggested,
    breakEven,
  };
}
