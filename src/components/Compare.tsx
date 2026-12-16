import { useState, useLayoutEffect } from "react";
import {
  channels,
  readMarket,
  writeMarket,
  watchSavedData,
  money,
  platforms,
} from "../lib/market";
import { calculate, example, type Values } from "../lib/profit";
import MarketIcon from "./MarketIcon";
import NumericInput from "./NumericInput";

export default function Compare() {
  const [rows, set] = useState(() =>
    channels.map(() => ({ ...example, percent: "" })),
  );
  const [error, warn] = useState("");
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    function restore() {
      try {
        set(channels.map(readMarket));
      } catch {
        warn("เบราว์เซอร์ไม่อนุญาตให้จำค่า");
      }
    }
    restore();
    setReady(true);
    return watchSavedData("draft", restore);
  }, []);
  const best = rows.every((r) => r.percent && r.percent !== ".")
    ? Math.max(...rows.map((r) => calculate(r).profit))
    : null;
  function input(label: string, key: keyof Values, index?: number) {
    const rate = key === "percent" || key === "commission";
    return (
      <label className="field">
        {label}
        <span className="input-wrap flex items-center">
          <NumericInput
            name={key}
            disabled={!ready}
            placeholder={key === "percent" ? "ระบุอัตรา" : "0"}
            value={rows[index ?? 0][key]}
            onValue={(value) => {
              const next = rows.map((r, i) =>
                index === undefined || i === index ? { ...r, [key]: value } : r,
              );
              set(next);
              warn("");
              try {
                const i = index ?? 0;
                writeMarket(channels[i], next[i]);
              } catch {
                warn("เบราว์เซอร์ไม่อนุญาตให้จำค่า");
              }
            }}
          />
          {rate ? "%" : "บาท"}
        </span>
      </label>
    );
  }
  return (
    <>
      <section
        className={`paper split ${Object.values(rows[0]).some((v) => v.length > 7) ? "long-inputs" : ""}`}
      >
        {input("ราคาขาย", "price")}
        {input("ต้นทุนสินค้า", "cost")}
        {input("ค่าแพ็ก", "packing")}
        {input("ค่าโฆษณาต่อชิ้น", "ads")}
        {input("ค่าส่งที่ร้านจ่าย", "shipping")}
        {input("ค่าอื่น ๆ ต่อชิ้น", "other")}
      </section>
      {error && <small role="alert">{error}</small>}
      <div className="comparison">
        {channels.map((m, i) => {
          const r = rows[i];
          const { profit, fee, suggested } = calculate(r);
          return (
            <section key={m} className="paper">
              <h2 className="flex items-center gap-2">
                <MarketIcon market={m} />
                {platforms[m].name}
              </h2>
              {input("ค่าธรรมเนียมหลัก", "percent", i)}
              {input(platforms[m].extra, "commission", i)}
              {input("ค่าคงที่ต่อออเดอร์", "fixed", i)}
              {suggested === null && <small>อัตรารวมตั้งแต่ 100% ขึ้นไป</small>}
              {r.percent && r.percent !== "." ? (
                <>
                  <p>ค่าธรรมเนียม {money(fee)} บาท</p>
                  <h3 className={profit < 0 ? "text-red-700" : "accent"}>
                    {profit < 0 ? "ขาดทุน" : "กำไร"} {money(Math.abs(profit))}{" "}
                    บาท
                  </h3>
                  {profit === best && (
                    <b>{profit < 0 ? "ขาดทุนน้อยที่สุด" : "คงเหลือสูงสุด"}</b>
                  )}
                </>
              ) : (
                <p>ระบุอัตราหลักเพื่อดูผล</p>
              )}
              <a href={platforms[m].path}>ดูรายละเอียด →</a>
            </section>
          );
        })}
      </div>
    </>
  );
}
