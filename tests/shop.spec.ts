import { test, expect } from "@playwright/test";

test("fees are independent across stores; saved product opens with original costs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByLabel("ราคาขาย", { exact: true }).fill("300");
  await page.getByRole("link", { name: "TikTok Shop", exact: true }).click();
  await expect(page.getByLabel("ราคาขาย", { exact: true })).toHaveValue("300");
  await page.getByLabel("ค่าธรรมเนียมแพลตฟอร์ม").fill("10");
  await page.getByLabel("ค่านายหน้า Affiliate").fill("5");
  await expect(page.locator(".amount")).toContainText("135.00");
  await page.getByRole("button", { name: "บันทึกสินค้า" }).click();
  await page.getByLabel("ชื่อสินค้า").fill("เสื้อสีฟ้า");
  await page.getByRole("button", { name: "บันทึกในเครื่อง" }).click();
  await expect(page.getByText("บันทึกเรียบร้อยแล้ว")).toBeVisible();
  await page.goto("/compare-platforms/");
  const rates = page.getByLabel(/ค่าธรรมเนียมหลัก/);
  await rates.nth(0).fill("12");
  await rates.nth(1).fill("10");
  await expect(rates.nth(2)).toHaveValue("10");
  await expect(page.locator(".comparison section").nth(1)).toContainText(
    "คงเหลือสูงสุด",
  );
  await page.getByLabel(/ต้นทุนสินค้า/).fill("500");
  await page.getByRole("link", { name: "สินค้าของฉัน" }).click();
  await page.getByRole("button", { name: /^เสื้อสีฟ้า/ }).click();
  await expect(page.locator(".amount")).toContainText("135.00");
  await page.getByRole("button", { name: "แชร์ผลลัพธ์" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "ดาวน์โหลดรูป" }).click();
  expect((await download).suggestedFilename()).toBe("kidkamrai.png");
});
