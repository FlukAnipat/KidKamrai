import { useEffect, useRef, useState } from "react";
import { ArrowDown, Layers3, X } from "lucide-react";
import { money } from "../lib/market";
import { normalizeInput } from "../lib/profit";

type Totals = { price: number; profit: number; pending: boolean };

export function SalesPreview({ price, profit, pending }: Totals) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [count, setCount] = useState("10");
  const qty = /^\d{1,4}$/.test(count) ? Number(count) : 0;
  return (
    <>
      <button
        className="projection"
        onClick={() => dialog.current?.showModal()}
      >
        <Layers3 size={17} /> ขายหลายชิ้น
      </button>
      <dialog className="forecast" ref={dialog} aria-label="ประมาณการยอดขาย">
        <button
          className="close"
          onClick={() => dialog.current?.close()}
          aria-label="ปิดประมาณการ"
        >
          <X />
        </button>
        <h2>ถ้าขายได้หลายชิ้น</h2>
        <label className="field">
          จำนวนที่ขาย
          <span className="input-wrap flex items-center">
            <input
              inputMode="numeric"
              value={count}
              placeholder="0"
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                const value = normalizeInput(e.target.value);
                setCount(value);
              }}
            />{" "}
            ชิ้น
          </span>
        </label>
        <div className="presets">
          {["1", "10", "50", "100"].map((n) => (
            <button
              key={n}
              aria-pressed={count === n}
              onClick={() => setCount(n)}
            >
              {n} ชิ้น
            </button>
          ))}
        </div>
        <div className="estimate" aria-live="polite">
          {qty > 0 ? (
            <>
              <div>
                ยอดขาย <b>{money(price * qty)} บาท</b>
              </div>
              <div>
                ค่าใช้จ่ายรวม <b>{money((price - profit) * qty)} บาท</b>
              </div>
              <div className={profit < 0 ? "text-red-700" : "accent"}>
                {profit < 0 ? "ขาดทุน" : "กำไร"}รวม{" "}
                <b>{money(Math.abs(profit) * qty)} บาท</b>
              </div>
            </>
          ) : (
            "กรอกจำนวน 1–9,999 ชิ้น"
          )}
        </div>
        {pending && <p>ยังไม่รวมค่าธรรมเนียมหลักของร้าน</p>}
        <p>คิดจาก 1 ชิ้นต่อออเดอร์ โดยใช้ราคาขายและค่าใช้จ่ายต่อชิ้นเท่าเดิม</p>
      </dialog>
    </>
  );
}

// Position the summary above the on-screen keyboard, not the layout viewport.
export function MobileProfit({
  profit,
  pending,
}: {
  profit: number;
  pending: boolean;
}) {
  const bar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = bar.current!;
    const form = document.querySelector<HTMLElement>(".cards .form")!;
    const result = document.getElementById("profit-summary")!;
    const viewport = window.visualViewport;
    const mobile = window.matchMedia("(max-width:800px)");
    function sync() {
      const bottom =
        (viewport?.height ?? window.innerHeight) + (viewport?.offsetTop ?? 0);
      const editing =
        form.contains(document.activeElement) &&
        document.activeElement instanceof HTMLInputElement;
      el.hidden =
        !mobile.matches ||
        !editing ||
        result.getBoundingClientRect().bottom <= bottom;
      if (el.hidden) return;
      el.style.bottom = `${Math.max(0, window.innerHeight - bottom) + 8}px`;
    }
    function keepVisible() {
      sync();
      const active = document.activeElement;
      if (el.hidden || !(active instanceof HTMLInputElement)) return;
      const overlap =
        active.getBoundingClientRect().bottom +
        18 -
        el.getBoundingClientRect().top;
      if (overlap > 0) window.scrollBy({ top: overlap, behavior: "instant" });
    }
    const resize = new ResizeObserver(sync);
    resize.observe(form);
    window.addEventListener("scroll", sync, { passive: true });
    viewport?.addEventListener("resize", keepVisible);
    viewport?.addEventListener("scroll", sync);
    form.addEventListener("focusin", keepVisible);
    form.addEventListener("focusout", sync);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", sync);
      viewport?.removeEventListener("resize", keepVisible);
      viewport?.removeEventListener("scroll", sync);
      form.removeEventListener("focusin", keepVisible);
      form.removeEventListener("focusout", sync);
    };
  }, []);
  return (
    <button
      hidden
      ref={bar}
      className={`mobile-profit ${profit < 0 ? "loss" : ""}`}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => {
        if (document.activeElement instanceof HTMLElement)
          document.activeElement.blur();
        document
          .getElementById("profit-summary")
          ?.scrollIntoView({ block: "center" });
      }}
    >
      <span>
        {profit < 0 ? "ขาดทุน" : "กำไร"}ต่อชิ้น
        {pending && <span className="block text-xs">ยังไม่หักอัตราหลัก</span>}
      </span>
      <b>{money(Math.abs(profit))} บาท</b>
      <ArrowDown size={17} />
    </button>
  );
}
