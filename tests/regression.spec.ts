import { test, expect } from "@playwright/test";

test("negative input is not silently turned into a positive price", async ({
  page,
}) => {
  await page.goto("/");
  const price = page.getByLabel("ราคาขาย", { exact: true });
  await price.fill("");
  await price.pressSequentially("-75");
  await expect(price).toHaveValue("-75");
  await expect(page.getByRole("alert")).toContainText("ใช้ค่าเดิม");
  await price.blur();
  await expect(price).toHaveValue("");
  await page.reload();
  await expect(price).toHaveValue("");
});

test("unreadable data is recoverable without overwriting saved records", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("kidkamrai:items", "broken"));
  await page.goto("/products/");
  const backup = page.waitForEvent("download");
  await page.getByText("ดาวน์โหลดข้อมูลเดิม").click();
  expect((await backup).suggestedFilename()).toBe(
    "kidkamrai-products-backup.json",
  );
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByText("ล้างรายการที่อ่านไม่ได้").click();
  expect(
    await page.evaluate(() => localStorage.getItem("kidkamrai:items")),
  ).toBe("broken");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByText("ล้างรายการที่อ่านไม่ได้").click();
  await expect(page.getByText(/ยังไม่มีสินค้า/)).toBeVisible();
});

test("offline bookmarks work with or without a trailing slash", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => resolve(),
          { once: true },
        ),
      );
  });
  await context.setOffline(true);
  await page.goto("/shopee?source=bookmark");
  await page.getByLabel("ค่าธรรมเนียมแพลตฟอร์ม").fill("15");
  await expect(page.locator(".amount")).toContainText("50.00");
  await page.goto("/blog/");
  await expect(page.locator(".links a")).toHaveCount(8);
});

test("typing grouping separators behaves like pasting them, including comparison", async ({
  page,
}) => {
  await page.goto("/");
  const price = page.getByLabel("ราคาขาย", { exact: true });
  await page.waitForSelector('[data-ready="true"]');
  await page.getByRole("button", { name: "เริ่มกรอกเอง" }).click();
  await price.pressSequentially("1,250.50");
  await price.press("Enter");
  await expect(price).toHaveValue("1250.50");
  await expect(page.getByLabel("ต้นทุนสินค้า")).toBeFocused();
  await page.getByLabel("ต้นทุนสินค้า").fill("๒๕๐,๕๐");
  await expect(page.locator(".amount")).toContainText("1,000.00");
  await page.goto("/compare-platforms/");
  const input = page.locator(".split input").first();
  await input.fill("");
  await input.pressSequentially("12,345,678.90");
  await input.blur();
  await expect(input).toHaveValue("12345678.90");
  await page.reload();
  await expect(input).toHaveValue("12345678.90");
});

test("a broken draft does not block recovery, or inject the sample fee", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("kidkamrai:v1", "{"));
  await page.goto("/shopee/");
  const price = page.getByLabel("ราคาขาย", { exact: true });
  await price.fill("295");
  await page.getByLabel("ค่าธรรมเนียมแพลตฟอร์ม").fill("12");
  await page.reload();
  await expect(price).toHaveValue("295");
  await expect(page.getByLabel("ค่าธรรมเนียมแพลตฟอร์ม")).toHaveValue("12");
  await page.goto("/");
  await expect(price).toHaveValue("295");
  await expect(page.getByLabel("ค่าธรรมเนียมแพลตฟอร์ม")).toHaveValue("");
});

test("a saved product survives a new calculation, invalid sibling and deletion in another tab", async ({
  page,
  context,
}) => {
  await page.goto("/lazada/");
  await page.getByLabel("ราคาขาย", { exact: true }).fill("285");
  await page.getByRole("button", { name: "บันทึกสินค้า" }).click();
  await page.getByLabel("ชื่อสินค้า").fill("กล่อง");
  await page.getByText("บันทึกในเครื่อง", { exact: true }).click();
  await expect(page.getByText("บันทึกเรียบร้อยแล้ว")).toBeVisible();
  await page.evaluate(() => {
    const k = "kidkamrai:items";
    localStorage.setItem(
      k,
      JSON.stringify([
        ...JSON.parse(localStorage.getItem(k)!),
        { id: "unknown" },
      ]),
    );
  });
  const other = await context.newPage();
  await other.goto("/products/");
  await expect(other.locator(".product")).toContainText("ยังไม่รวมค่าธรรมเนียมหลัก");
  await page.goto("/products/");
  await page.getByText("คำนวณสินค้าใหม่").click();
  await expect(page.getByLabel("ราคาขาย", { exact: true })).toHaveValue("");
  await page.goto("/products/");
  await expect(page.locator(".product")).toContainText("285.00");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "ลบ กล่อง" }).click();
  await expect(other.locator(".product")).toHaveCount(0);
  await expect(other.getByRole("status")).toContainText("1 รายการที่อ่านไม่ได้");
  expect(
    await page.evaluate(() => localStorage.getItem("kidkamrai:items")),
  ).toBe('[{"id":"unknown"}]');
});

test("concurrent marketplace and comparison tabs keep the latest price and separate rates", async ({
  page,
  context,
}) => {
  await page.goto("/compare-platforms/");
  const shop = await context.newPage();
  await shop.goto("/shopee/");
  await shop.getByLabel("ราคาขาย", { exact: true }).fill("500");
  await shop.getByLabel("ค่าธรรมเนียมแพลตฟอร์ม").fill("10");
  await expect(page.locator(".split input").first()).toHaveValue("500");
  await expect(page.locator(".comparison input").first()).toHaveValue("10");
  await page
    .locator(".comparison section")
    .nth(1)
    .locator("input")
    .first()
    .fill("5");
  await page.locator(".split input").nth(1).fill("200");
  await expect(shop.locator(".amount")).toContainText("220.00");
  await expect(shop.getByLabel("ค่าธรรมเนียมแพลตฟอร์ม")).toHaveValue("10");
});

test("invalid quantity cannot leave a stale projection on screen", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForSelector('[data-ready="true"]');
  await page.getByRole("button", { name: "ขายหลายชิ้น" }).click();
  const qty = page.getByLabel(/จำนวนที่ขาย/);
  await qty.fill("10000");
  await expect(page.locator(".estimate")).toContainText("กรอกจำนวน");
  await qty.fill("๕๐");
  await expect(page.locator(".estimate")).toContainText("2,500.00");
});
