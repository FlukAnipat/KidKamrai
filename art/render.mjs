// Build-time illustration. No WebGL or Three.js on the customer's device.
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.on("pageerror", console.error);
  const sources = {
    "/scene.js": "art/scene.mjs",
    "/three.js": "node_modules/three/build/three.module.js",
    "/three.core.js": "node_modules/three/build/three.core.js",
    "/box.js":
      "node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js",
  };
  await page.route("**/*", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: `<script type="importmap">{"imports":{"three":"/three.js"}}</script>`,
      });
    if (!sources[path]) return route.abort();
    return route.fulfill({
      contentType: "text/javascript",
      body: await readFile(sources[path]),
    });
  });
  await page.goto("http://render.local/");
  const image = await page.evaluate(
    async () => (await import("/scene.js")).default,
  );
  const png = Buffer.from(image.split(",")[1], "base64");
  await sharp(png)
    .resize(1000)
    .webp({ quality: 94 })
    .toFile("public/shop.webp");
  const card = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#edf4ff";
    ctx.fillRect(0, 0, 1200, 630);
    ctx.drawImage(img, 434, 140, 816, 340);
    ctx.fillStyle = "#2360ef";
    ctx.font = "bold 50px Arial";
    ctx.fillText("KidKamrai", 68, 196);
    ctx.fillStyle = "#102357";
    ctx.font = "bold 78px Tahoma";
    ctx.fillText("คิดกำไร", 68, 315);
    ctx.font = "38px Tahoma";
    ctx.fillText("รู้กำไรก่อนตั้งราคาขาย", 68, 405);
    return canvas.toDataURL();
  }, image);
  await sharp(Buffer.from(card.split(",")[1], "base64"))
    .jpeg({ quality: 92 })
    .toFile("public/social.jpg");
} finally {
  await browser.close();
}
