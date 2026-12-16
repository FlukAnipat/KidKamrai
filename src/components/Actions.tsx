import { useState, useRef } from "react";
import { Bookmark, Share2, Copy, Download, X } from "lucide-react";
import {
  type Market,
  money,
  platforms,
  products,
  store,
  UnreadableProducts,
} from "../lib/market";
import { calculate, formatMargin, type Values } from "../lib/profit";

export default function Actions({
  values,
  market,
}: {
  values: Values;
  market: Market;
}) {
  const save = useRef<HTMLDialogElement>(null);
  const share = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState("");
  const { price, profit } = calculate(values);
  const lines = [
    `ราคาขาย ${money(price)} บาท`,
    `${profit < 0 ? "ขาดทุน" : "กำไร"}ต่อชิ้น ${money(Math.abs(profit))} บาท`,
    `อัตรากำไร ${formatMargin(profit, price)}`,
    ...(market !== "general" && (!values.percent || values.percent === ".")
      ? ["ยังไม่รวมค่าธรรมเนียมหลัก"]
      : []),
  ];
  function saveProduct() {
    try {
      const list = products();
      const id = list.find(
        (p) => p.name === name.trim() && p.market === market,
      )?.id;
      if (id && !window.confirm("บันทึกทับสินค้าเดิมในช่องทางนี้หรือไม่?")) return;
      if (!id && list.length >= 10) {
        setSaveError("เต็ม 10 รายการแล้ว ลบรายการเก่าในสินค้าของฉันก่อนบันทึก");
        return;
      }
      store([
        {
          id:
            id ??
            Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
          name: name.trim(),
          market,
          values,
        },
        ...list.filter((p) => p.id !== id),
      ]);
      setSaved(true);
    } catch (e) {
      setSaveError(
        e instanceof UnreadableProducts
          ? "อ่านข้อมูลเดิมไม่ได้ เปิด “สินค้าของฉัน” เพื่อสำรองและแก้ไขรายการ"
          : "บันทึกไม่ได้ กรุณาตรวจสอบพื้นที่จัดเก็บของเบราว์เซอร์",
      );
    }
  }
  async function send(copy: boolean) {
    const text = [
      ...lines,
      `คิดกำไร • ${location.origin}${platforms[market].path}`,
    ].join("\n");
    try {
      if (!copy && navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setMessage("คัดลอกผลลัพธ์แล้ว");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        setMessage("แชร์ไม่ได้ ลองดาวน์โหลดรูปภาพแทน");
    }
  }
  async function download() {
    await document.fonts.ready;
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 880;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = profit < 0 ? "#b61e40" : "#2159e7";
    ctx.fillRect(0, 0, 1080, 880);
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ["คิดกำไร • KidKamrai", ...lines, `คำนวณฟรีที่ ${location.host}`].forEach(
      (line, i, list) => {
        ctx.font = `${i === 2 ? 700 : 500} ${[52, 50, 80, 55, 38, 38][i]}px "Noto Sans Thai Variable", sans-serif`;
        ctx.fillText(
          line,
          540,
          i === list.length - 1 ? 770 : [142, 314, 460, 572, 654][i],
          990,
        );
      },
    );
    const a = document.createElement("a");
    a.href = c.toDataURL();
    a.download = "kidkamrai.png";
    a.click();
  }
  return (
    <>
      <div className="actions">
        <button
          onClick={() => {
            setSaveError("");
            setSaved(false);
            setName("");
            save.current?.showModal();
          }}
        >
          <Bookmark size={18} />
          บันทึกสินค้า
        </button>
        <button
          onClick={() => {
            setMessage("");
            share.current?.showModal();
          }}
        >
          <Share2 size={18} />
          แชร์ผลลัพธ์
        </button>
      </div>
      <dialog ref={save} aria-label="บันทึกสินค้า">
        <button
          aria-label="ปิดหน้าบันทึก"
          className="close"
          onClick={() => save.current?.close()}
        >
          <X />
        </button>
        {saved ? (
          <>
            <h2>บันทึกเรียบร้อยแล้ว</h2>
            <p>เก็บไว้ในเบราว์เซอร์นี้เท่านั้น</p>
            <a className="goal" href="/products/">
              ดูสินค้าของฉัน
            </a>
          </>
        ) : (
          <>
            <h2>บันทึกสินค้า</h2>
            <p>{platforms[market].name} · เก็บได้ 10 รายการในเบราว์เซอร์นี้</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveProduct();
              }}
            >
              <label className="field">
                ชื่อสินค้า
                <span className="input-wrap flex">
                  <input
                    required
                    maxLength={70}
                    placeholder="เช่น กระเป๋าผ้าสีฟ้า"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSaveError("");
                    }}
                  />
                </span>
              </label>
              <button className="goal w-full" disabled={!name.trim()}>
                บันทึกในเครื่อง
              </button>
            </form>
            {saveError && <p role="alert">{saveError}</p>}
          </>
        )}
      </dialog>
      <dialog ref={share} aria-label="แชร์ผลลัพธ์">
        <button
          aria-label="ปิดหน้าแชร์"
          className="close"
          onClick={() => share.current?.close()}
        >
          <X />
        </button>
        <h2>แชร์ผลลัพธ์</h2>
        <p className="whitespace-pre-line">{lines.join("\n")}</p>
        <p>แชร์เฉพาะผลด้านบนและลิงก์เว็บ ไม่แสดงต้นทุน</p>
        <button className="goal w-full" onClick={() => send(false)}>
          <Share2 size={18} />
          แชร์หรือคัดลอกข้อความ
        </button>
        <div className="actions">
          <button onClick={() => send(true)}>
            <Copy size={17} />
            คัดลอก
          </button>
          <button onClick={download}>
            <Download size={17} />
            ดาวน์โหลดรูป
          </button>
        </div>
        {message && <p role="status">{message}</p>}
      </dialog>
    </>
  );
}
