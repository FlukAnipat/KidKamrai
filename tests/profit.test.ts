import { expect, test } from "vitest";
import { calculate, example, blank, formatMargin } from "../src/lib/profit";

test("margin rounds exact ties and does not show a tiny loss as zero", () => {
  expect(formatMargin(3, 4000)).toBe("0.08%");
  expect(formatMargin(-3, 4000)).toBe("-0.08%");
  expect(formatMargin(-1, 50000)).toBe("> -0.01%");
  expect(formatMargin(0, 50000)).toBe("0.00%");
  expect(formatMargin(-100, 0)).toBe("—");
});

test("example and inverse pricing", () => {
  expect(calculate(example)).toMatchObject({
    profit: 5000,
    fee: 3000,
    margin: 25,
    suggested: 20000,
    breakEven: 14118,
  });
});
test("recommended floor covers shipping, fixed, other and commission fees", () => {
  const input = {
    ...example,
    shipping: "9.50",
    other: "3",
    fixed: "1.50",
    commission: "5",
  };
  expect(calculate(input)).toMatchObject({
    profit: 2600,
    breakEven: 16750,
    extra: 4250,
  });
  expect(calculate({ ...input, price: "167.50" }).profit).toBe(0);
  expect(calculate({ ...input, price: "167.49" }).profit).toBe(-1);
  expect(calculate({ ...input, percent: "95" }).breakEven).toBeNull();
});
test("loss including fixed order fee", () => {
  expect(calculate({ ...example, fixed: "60" })).toMatchObject({
    profit: -1000,
    margin: -5,
    suggested: 27059,
  });
});
test("zero price has no margin", () => {
  expect(calculate(blank)).toMatchObject({
    margin: null,
    profit: 0,
    suggested: 0,
  });
});
test.each(["100", "100.01", "150"])(
  "no suggested price at %s percent",
  (percent) => {
    expect(calculate({ ...example, percent }).suggested).toBeNull();
  },
);
test("half satang fees round up and prices always round up", () => {
  expect(
    calculate({ ...blank, price: "0.10", percent: "5", target: "0.10" }),
  ).toMatchObject({ fee: 1, profit: 9, suggested: 11 });
});
