import { useLayoutEffect, useRef, useState } from "react";
import {
  Calculator as Calc,
  ChevronDown,
  ChevronRight,
  Info,
  CircleHelp,
  Truck,
  Ellipsis,
  Undo2,
  Scale,
  Megaphone,
  Package,
  PackagePlus,
  Percent,
  ReceiptText,
  RotateCcw,
  Tag,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  blank,
  calculate,
  example,
  formatMargin,
  type Values,
} from "../lib/profit";

import {
  type Market,
  markets,
  platforms,
  money,
  readMarket,
  writeMarket,
  watchSavedData,
} from "../lib/market";
import MarketIcon from "./MarketIcon";
import NumericInput from "./NumericInput";
import Actions from "./Actions";
import { SalesPreview, MobileProfit } from "./SalesPreview";
export default function Calculator({ market }: { market: Market }) {
  const platform = platforms[market];
  const specific = market !== "general";
  const [values, setValues] = useState(
    specific ? { ...example, percent: "" } : example,
  );
  const [expanded, setExpanded] = useState(false);
  const [previous, setPrevious] = useState<Values | null>(null);
  const feeGuide = useRef<HTMLDialogElement>(null);
  const priceField = useRef<HTMLInputElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const goal = useRef<HTMLDialogElement>(null);

  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useLayoutEffect(() => {
    function restore() {
      try {
        setValues(readMarket(market));
        setPrevious(null);
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    }
    restore();
    setReady(true);
    return watchSavedData("draft", restore);
  }, [market]);

  function update(next: Values) {
    setValues(next);
    setPrevious(null);
    try {
      writeMarket(market, next);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  const { price, cost, extra, fee, fixed, profit, suggested, breakEven } =
    calculate(values);
  const sample =
    values.price === example.price &&
    values.cost === example.cost &&
    values.packing === example.packing &&
    values.ads === example.ads &&
    !Number(values.other) &&
    !Number(values.shipping) &&
    !fixed &&
    !Number(values.commission) &&
    (values.percent === example.percent || (specific && !values.percent));
  const missingRate = specific && (!values.percent || values.percent === ".");
  const expenseList = (
    [
      ["แพ็ก", values.packing],
      ["โฆษณา", values.ads],
      ["ค่าส่ง", values.shipping],
      ["ค่าคงที่", values.fixed],
      ["อื่น ๆ", values.other],
    ] as const
  )
    .filter(([, v]) => Number(v) > 0)
    .map(([name, v]) => `${name} ${Number(v).toLocaleString("en-US")}`)
    .join(" · ");
  const loss = profit < 0;
  const parts = [
    ["ต้นทุนสินค้า", cost, "#8daffb"],
    ["ค่าธรรมเนียมรวม", fee, "#ffb443"],
    ["ค่าใช้จ่ายอื่น", extra, "#23bda3"],
    [loss ? "ขาดทุน" : "กำไรสุทธิ", profit, loss ? "#d42746" : "#255eee"],
  ] as const;
  const chartTotal = cost + fee + extra + Math.max(profit, 0);
  let used = 0;
  const segments = parts.map(([name, n, color]) => {
    if (n <= 0) return null;
    const width = (n / chartTotal) * 100;
    const offset = used;
    used += width;
    return (
      <circle
        key={name}
        cx="60"
        cy="60"
        r="51"
        pathLength="100"
        stroke={color}
        strokeDasharray={`${width === 100 ? 100 : Math.max(width * 0.85, width - 0.7)} 100`}
        strokeDashoffset={-offset}
      />
    );
  });

  function field(name: keyof Values, label: string, Icon: LucideIcon) {
    const isRate = name === "percent" || name === "commission";
    return (
      <label className="field">
        {label}
        <span className="input-wrap flex items-center">
          <Icon size={20} aria-hidden />
          <NumericInput
            name={name}
            ref={name === "price" ? priceField : undefined}
            disabled={!ready}
            aria-label={label}
            enterKeyHint={name === "price" || name === "cost" ? "next" : "done"}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              const input = event.currentTarget;
              if (name === "price" || name === "cost") {
                const items = Array.from(
                  input.closest("section")!.querySelectorAll("input"),
                );
                items[items.indexOf(input) + 1]?.focus();
              } else input.blur();
            }}
            placeholder={specific && name === "percent" ? "ระบุอัตรา" : "0"}
            value={values[name]}
            onValue={(text) => update({ ...values, [name]: text })}
          />
          {isRate ? "%" : "บาท"}
        </span>
      </label>
    );
  }

  return (
    <>
      <div className="cards grid" data-ready={ready}>
        <section className="card form">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2.5">
              <Calc size={24} className="accent" />
              ข้อมูลการขาย
              {sample && <span className="sample-tag">ตัวอย่าง</span>}
            </h2>
            {previous ? (
              <button className="clear" onClick={() => update(previous)}>
                <Undo2 size={16} />
                ย้อนกลับ
              </button>
            ) : (
              <button
                className="clear"
                onClick={() => {
                  update(blank);
                  setPrevious(values);
                  priceField.current?.focus();
                }}
              >
                <RotateCcw size={16} />
                {sample ? "เริ่มกรอกเอง" : "ล้างข้อมูล"}
              </button>
            )}
          </div>
          {storageError && (
            <small role="status">
              เบราว์เซอร์จำค่าไม่ได้ ข้อมูลที่กรอกจะหายเมื่อออกจากหน้านี้
            </small>
          )}
          <div className="platforms" role="group" aria-label="ช่องทางการขาย">
            {markets.map((id) => (
              <a
                key={id}
                href={platforms[id].path}
                aria-current={id === market ? "page" : undefined}
              >
                <MarketIcon market={id} />
                {platforms[id].name}
              </a>
            ))}
          </div>
          <div
            className={`prices ${Math.max(values.price.length, values.cost.length) > 7 ? "long-inputs" : ""}`}
          >
            {field("price", "ราคาขาย", Tag)}
            {field("cost", "ต้นทุนสินค้า", Package)}
          </div>
          <div className={specific ? "rates pair grid grid-cols-2" : "rates"}>
            {field("percent", "ค่าธรรมเนียมแพลตฟอร์ม", Percent)}
            {specific && field("commission", platform.extra, Percent)}
            <button
              className="rate-help"
              aria-label="วิธีดูค่าธรรมเนียม"
              onClick={() => feeGuide.current?.showModal()}
            >
              <CircleHelp size={16} />
              {specific ? "ดูค่าธรรมเนียมจากไหน?" : "ดูจากไหน?"}
            </button>
          </div>
          {missingRate && (
            <p className="hint">ใส่อัตราของร้าน หรือใส่ 0 หากไม่มีค่าธรรมเนียม</p>
          )}
          {suggested === null && (
            <small role="alert">
              ค่าธรรมเนียมตั้งแต่ 100% ขึ้นไป ไม่สามารถคำนวณราคาแนะนำได้
            </small>
          )}
          <div className="extras">
            <button
              className="w-full"
              data-large={extra + fixed >= 10000000}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              <PackagePlus size={22} className="accent" />
              <div>
                ค่าใช้จ่ายเพิ่มเติม
                <div className="cost-summary">
                  {expenseList || "ค่าแพ็ก โฆษณา ค่าส่ง และค่าคงที่"}
                </div>
              </div>
              <span className="ml-auto">{money(extra + fixed)} บาท</span>
              <ChevronDown size={19} />
            </button>
            {expanded && (
              <div
                className={`pair grid grid-cols-2 mt-4 ${[values.packing, values.ads, values.shipping, values.fixed].some((v) => v.length > 7) ? "long-inputs" : ""}`}
              >
                {field("packing", "ค่าแพ็ก", Package)}
                {field("ads", "ค่าโฆษณาต่อชิ้น", Megaphone)}
                {field("shipping", "ค่าส่งที่ร้านจ่าย", Truck)}
                {field("fixed", "ค่าคงที่ต่อออเดอร์", ReceiptText)}
                {field("other", "ค่าอื่น ๆ ต่อชิ้น", Ellipsis)}
                {fixed > 0 && (
                  <p className="hint">ค่าคงที่นับในค่าธรรมเนียมรวม เพียงครั้งเดียว</p>
                )}
              </div>
            )}
          </div>
        </section>
        <section className="card results">
          <div id="profit-summary" className={"total" + (loss ? " loss" : "")}>
            <svg
              className="graph"
              aria-hidden="true"
              viewBox="0 0 210 160"
              fill="currentColor"
            >
              <g opacity=".09">
                <rect x="25" y="136" width="26" height="46" rx="5" />
                <rect x="66" y="111" width="26" height="78" rx="5" />
                <rect x="107" y="85" width="26" height="102" rx="5" />
                <rect x="148" y="50" width="26" height="140" rx="5" />
              </g>
              <path
                d="M2 126Q102 102 166 16m-30 6 31-8-1 30"
                opacity=".16"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="result-heading flex items-center justify-between">
              <h2 className="flex items-center gap-2.5">
                <Wallet size={23} />
                {loss ? "ขาดทุน" : "กำไร"}ต่อชิ้น
              </h2>
              <SalesPreview
                price={price}
                profit={profit}
                pending={missingRate}
              />
            </div>
            <div
              className="amount flex items-center flex-wrap"
              aria-live="polite"
              aria-atomic="true"
            >
              <strong
                className={
                  Math.abs(profit) >= 10000000 ? "wide-amount" : undefined
                }
              >
                {money(profit)}
              </strong>{" "}
              บาท
              <span
                className="badge inline-flex items-center gap-1.5"
                aria-label="อัตรากำไร"
              >
                {loss ? <TrendingDown size={19} /> : <TrendingUp size={19} />}
                {formatMargin(profit, price)}
              </span>
            </div>
            <div className="floor">
              <Scale size={17} />
              {missingRate ? (
                "ยังไม่ได้ใส่อัตราค่าธรรมเนียมหลัก"
              ) : breakEven === null ? (
                "คำนวณราคาคุ้มทุนไม่ได้"
              ) : (
                <>
                  <span>
                    ราคาคุ้มทุน <b>{money(breakEven)} บาท</b>
                  </span>
                  {price > 0 && price !== breakEven && (
                    <span>
                      {price > breakEven ? "ลดได้อีก" : "เพิ่มอีก"}{" "}
                      <b>{money(Math.abs(price - breakEven))} บาท</b>
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="details">
            <h3>{loss ? "สัดส่วนค่าใช้จ่าย" : "สัดส่วนราคาขาย"}</h3>
            <div className="breakdown">
              <div className="donut">
                <svg
                  viewBox="0 0 120 120"
                  aria-hidden="true"
                  fill="none"
                  strokeWidth="16"
                >
                  <circle cx="60" cy="60" r="51" stroke="#eff3fb" />
                  {segments}
                </svg>
                <div>
                  {loss ? "ค่าใช้จ่าย" : "ราคาขาย"}
                  <b className={chartTotal > 99999 ? "large" : ""}>
                    {money(chartTotal)}
                  </b>
                </div>
              </div>
              <div>
                {parts.map(([label, n, color]) => (
                  <div key={label} className="row flex items-center gap-2.5">
                    <i style={{ background: color }} />
                    {label}
                    <b
                      className="ml-auto"
                      style={n < 0 ? { color } : undefined}
                    >
                      {money(n)} บาท
                    </b>
                  </div>
                ))}
              </div>
            </div>
            <button
              className="goal w-full"
              disabled={suggested === null}
              onClick={() => goal.current?.showModal()}
            >
              <Target size={21} />
              คำนวณราคาขายตามกำไรที่ต้องการ
              <ChevronRight size={19} />
            </button>
            <Actions values={values} market={market} />
          </div>
        </section>
      </div>
      <MobileProfit profit={profit} pending={missingRate} />
      <dialog ref={feeGuide} aria-label="วิธีดูค่าธรรมเนียม">
        <button
          className="close"
          aria-label="ปิดคำแนะนำ"
          onClick={() => feeGuide.current?.close()}
        >
          <X />
        </button>
        <h2>ดูค่าธรรมเนียมจากไหน?</h2>
        <p>เปิดใบสรุปรายรับของออเดอร์ที่สำเร็จในศูนย์ผู้ขาย แล้วดูรายการค่าบริการที่ร้านถูกหัก</p>
        <p>
          {platform.hint} รวมเฉพาะอัตราที่คิดจากฐานราคาเดียวกัน เช่น 8% กับ 2% ให้กรอก 10
        </p>
        <p>
          ค่าที่คิดเป็นบาทต่อออเดอร์ให้ใส่ใน “ค่าใช้จ่ายเพิ่มเติม” ตัวเลขตัวอย่าง 15%
          ไม่ใช่อัตราทางการ
        </p>
        {specific && (
          <a
            className="goal"
            href={platform.source}
            target="_blank"
            rel="noopener noreferrer"
          >
            ตรวจข้อมูลกับ {platform.name} ↗
          </a>
        )}
      </dialog>
      <p className="note flex justify-center gap-2">
        <Info size={16} />
        ผลลัพธ์เป็นค่าประมาณ ค่าธรรมเนียมจริงอาจแตกต่างกันตามร้านค้าและหมวดสินค้า
      </p>
      <dialog ref={goal} aria-label="คำนวณราคาขาย">
        <button
          className="close"
          aria-label="ปิด"
          onClick={() => goal.current?.close()}
        >
          <X />
        </button>
        <h2>คำนวณราคาขาย</h2>
        {missingRate && <p>ราคานี้ยังไม่รวมค่าธรรมเนียมหลักของร้าน</p>}
        {field("target", "กำไรที่ต้องการต่อชิ้น", Target)}
        <p aria-live="polite">
          ราคาที่ควรตั้ง{" "}
          <strong className="accent">
            {suggested === null ? "—" : money(suggested)} บาท
          </strong>
        </p>
        <p>อิงจากต้นทุนและค่าธรรมเนียมที่กรอก ปัดราคาขึ้นเป็นสตางค์</p>
        {suggested !== null && suggested > 9999999999 && (
          <small role="alert">
            ราคาที่แนะนำเกินวงเงินที่ช่องราคาขายรองรับ (99,999,999.99 บาท)
          </small>
        )}
        {suggested !== null && suggested <= 9999999999 && (
          <button
            className="goal w-full"
            onClick={() => {
              update({ ...values, price: (suggested / 100).toFixed(2) });
              goal.current?.close();
            }}
          >
            ใช้ราคานี้
          </button>
        )}
      </dialog>
      <dialog id="help" ref={help} aria-label="วิธีใช้งาน">
        <button
          className="close"
          aria-label="ปิด"
          onClick={() => help.current?.close()}
        >
          <X />
        </button>
        <h2>วิธีใช้งาน</h2>
        <p>1. เปลี่ยนราคาขายและต้นทุนตัวอย่างเป็นราคาต่อชิ้นของคุณ</p>
        <p>
          2. ใส่เปอร์เซ็นต์ค่าธรรมเนียมรวมและค่าคงที่สำหรับ 1 ชิ้นต่อออเดอร์ ตัวเลข 15%
          เป็นเพียงตัวอย่าง ตรวจสอบอัตราล่าสุดจากร้านของคุณ
        </p>
        <p>
          3. เปิด “ค่าใช้จ่ายเพิ่มเติม” เพื่อแก้ค่าแพ็ก ค่าโฆษณา ค่าส่ง และค่าคงที่ หรือกด
          “เริ่มกรอกเอง” เพื่อล้างตัวอย่างทั้งหมด
        </p>
        <p>
          4. ดูกำไรหลังหักค่าใช้จ่ายทันที เปอร์เซ็นต์คิดจากราคาขาย
          หรือเลือกคำนวณราคาขายเพื่อกำหนดกำไรที่ต้องการ
        </p>
        <p>เว็บจำค่าล่าสุดในเบราว์เซอร์นี้ กด “ล้างข้อมูล” เพื่อเริ่มใหม่</p>
        <p>
          ติดตั้งในมือถือได้จากเมนูเบราว์เซอร์ เลือก “เพิ่มไปยังหน้าจอโฮม” หรือ “ติดตั้งแอป”
          บนอุปกรณ์ที่รองรับ
        </p>
        <button
          className="goal w-full"
          onClick={() => {
            update(example);
            help.current?.close();
          }}
        >
          ใช้ตัวเลขตัวอย่าง
        </button>
      </dialog>
    </>
  );
}
