import { expect, test } from "@playwright/test";

test("short phone viewport keeps the profit accessible while entering a price", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 480 });
  await page.goto("/");
  await page.waitForSelector('[data-ready="true"]');
  await expect(page.locator(".floor")).toContainText("141.18");
  await expect(page.locator(".floor")).toContainText("58.82");
  await page.getByRole("button", { name: "เริ่มกรอกเอง" }).click();
  const price = page.getByLabel("ราคาขาย", { exact: true });
  await expect(price).toBeFocused();
  await expect(page.getByLabel("ต้นทุนสินค้า")).toHaveValue("");
  await expect(page.locator(".cost-summary")).not.toContainText("โฆษณา 20");
  await page.getByRole("button", { name: "ย้อนกลับ" }).click();
  await price.fill("300");
  const mini = page.locator(".mobile-profit");
  await expect(mini).toBeVisible();
  await expect(mini).toContainText("135.00");
  await mini.click();
  await expect(mini).not.toBeVisible();
  await expect(page.locator(".total")).toBeInViewport();
  await page.getByRole("button", { name: "ขายหลายชิ้น" }).click();
  await page.getByRole("button", { name: "100 ชิ้น" }).click();
  await expect(page.locator(".estimate")).toContainText("13,500.00");
});

test("localized prices, zero price and restoring the example", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForSelector('[data-ready="true"]');
  const price = page.getByLabel("ราคาขาย", { exact: true });
  const amount = page.locator(".amount");
  await price.fill("1,250.50");
  await expect(amount).toContainText("942.92");
  await price.fill("๑๕๐");
  await expect(amount).toContainText("7.50");
  await price.fill("99,99");
  await expect(amount).toContainText("-35.01");
  await price.fill("0");
  await expect(amount).toContainText("—");
  await page.getByRole("button", { name: "วิธีใช้งาน" }).click();
  await page.getByRole("button", { name: "ใช้ตัวเลขตัวอย่าง" }).click();
  await expect(price).toHaveValue("200");
  await expect(amount).toContainText("50.00");
});

test("mobile seller edits fees, checks target, reloads and clears", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForSelector('[data-ready="true"]');
  const amount = page.locator(".amount");
  await expect(amount).toContainText("50.00");
  await expect(amount).toContainText("25.00%");
  await page.getByRole("button", { name: /ค่าใช้จ่ายเพิ่มเติม/ }).click();
  await page.getByLabel("ค่าแพ็ก").fill("70");
  await expect(page.locator(".total")).toContainText("ขาดทุน");
  await expect(amount).toContainText("-10.00");
  await page.getByRole("button", { name: /คำนวณราคาขาย/ }).click();
  await page.getByLabel("กำไรที่ต้องการต่อชิ้น").fill("60");
  await expect(page.getByRole("dialog")).toContainText("282.36");
  await page.getByRole("button", { name: "ปิด", exact: true }).click();
  await page.reload();
  await expect(amount).toContainText("-10.00");
  await page.getByLabel("ค่าธรรมเนียมแพลตฟอร์ม").fill("100");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /คำนวณราคาขาย/ }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "ล้างข้อมูล" }).click();
  await expect(amount).toContainText("0.00");
  await page.reload();
  await expect(page.getByLabel("ราคาขาย", { exact: true })).toHaveValue("");
  for (const width of [320, 375, 390, 820, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBe(width);
  }
});
