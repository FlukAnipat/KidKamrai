import { useState, useEffect } from "react";
import { Trash2, ChevronRight } from "lucide-react";
import {
  type Product,
  products,
  store,
  money,
  platforms,
  writeMarket,
  watchSavedData,
  productLibrary,
  UnreadableProducts,
  exportLibrary,
  resetUnreadableLibrary,
} from "../lib/market";
import { blank, calculate } from "../lib/profit";
import MarketIcon from "./MarketIcon";

export default function Library() {
  const [items, set] = useState<Product[]>([]);
  const [error, fail] = useState<false | true | "corrupt">(false);
  const [skipped, setSkipped] = useState(0);
  function restore() {
    try {
      const library = productLibrary();
      set(library.items);
      setSkipped(library.skipped);
      fail(false);
    } catch (e) {
      fail(e instanceof UnreadableProducts ? "corrupt" : true);
    }
  }
  useEffect(() => {
    restore();
    return watchSavedData("products", restore);
  }, []);
  if (error === "corrupt")
    return (
      <div className="paper">
        <p role="alert">
          อ่านรายการสินค้าไม่ได้ ข้อมูลเดิมยังอยู่ในเครื่อง กรุณาสำรองข้อมูลก่อนเริ่มใหม่
        </p>
        <button className="primary" onClick={exportLibrary}>
          ดาวน์โหลดข้อมูลเดิม
        </button>
        <button
          className="goal w-full"
          onClick={() => {
            if (!confirm("ล้างรายการสินค้าที่อ่านไม่ได้ทั้งหมด? การลบนี้กู้คืนไม่ได้")) return;
            try {
              resetUnreadableLibrary();
              restore();
            } catch {
              fail(true);
            }
          }}
        >
          ล้างรายการที่อ่านไม่ได้
        </button>
      </div>
    );
  if (error)
    return <p role="alert">เข้าถึงข้อมูลไม่ได้ โปรดตรวจสอบการตั้งค่าเบราว์เซอร์</p>;
  return (
    <>
      {skipped > 0 && (
        <div className="paper">
          <p role="status">มีสินค้า {skipped} รายการที่อ่านไม่ได้ ข้อมูลเดิมยังอยู่ในเครื่อง</p>
          <button className="primary" onClick={exportLibrary}>
            ดาวน์โหลดข้อมูลเดิม
          </button>
        </div>
      )}
      {items.length === 0 && !skipped && (
        <div className="paper">
          ยังไม่มีสินค้า กด “บันทึกสินค้า” ใต้ผลกำไรเพื่อเก็บรายการแรก
        </div>
      )}
      {items.map((p) => {
        const { price, profit } = calculate(p.values);
        return (
          <div className="paper flex items-center gap-3" key={p.id}>
            <button
              className="product"
              onClick={() => {
                try {
                  writeMarket(p.market, p.values);
                  location.assign(platforms[p.market].path);
                } catch {
                  fail(true);
                }
              }}
            >
              <MarketIcon market={p.market} />
              <div>
                <h3>{p.name}</h3>
                <p>
                  {platforms[p.market].name} · ขาย {money(price)} บาท ·{" "}
                  {profit < 0 ? "ขาดทุน" : "กำไร"} {money(Math.abs(profit))} บาท
                  {p.market !== "general" &&
                    (!p.values.percent || p.values.percent === ".") &&
                    " (ยังไม่รวมค่าธรรมเนียมหลัก)"}
                </p>
              </div>
              <ChevronRight className="ml-auto" />
            </button>
            <button
              aria-label={`ลบ ${p.name}`}
              className="delete"
              onClick={() => {
                if (!confirm(`ลบ ${p.name} จากเครื่องนี้?`)) return;
                try {
                  const next = products().filter((s) => s.id !== p.id);
                  store(next);
                  set(next);
                } catch {
                  fail(true);
                }
              }}
            >
              <Trash2 size={20} />
            </button>
          </div>
        );
      })}
      <button
        className="primary"
        onClick={() => {
          try {
            writeMarket("general", blank);
            location.assign("/");
          } catch {
            fail(true);
          }
        }}
      >
        คำนวณสินค้าใหม่
      </button>
    </>
  );
}
