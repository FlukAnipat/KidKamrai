import { useState, type ComponentProps } from "react";
import { fields, normalizeInput, type Values } from "../lib/profit";

type Props = Omit<ComponentProps<"input">, "value" | "onChange" | "name"> & {
  name: keyof Values;
  value: string;
  onValue: (next: string) => void;
};

export default function NumericInput({
  name,
  value,
  onValue,
  ...props
}: Props) {
  // Preserve separators while editing so "1,250" doesn't turn into
  // "1.250" before the last key is pressed.
  const [draft, setDraft] = useState<{
    raw: string;
    normalized: string;
  } | null>(null);
  const [invalid, setInvalid] = useState(false);
  const shown = draft?.normalized === value ? draft.raw : value;
  const rate = name === "percent" || name === "commission";
  return (
    <>
      <input
        {...props}
        name={name}
        value={shown}
        aria-invalid={invalid}
        inputMode="decimal"
        onFocus={(e) => e.currentTarget.select()}
        onBlur={() => {
          setDraft(null);
          setInvalid(false);
        }}
        onChange={(e) => {
          const raw = e.target.value.trim();
          const text = normalizeInput(raw);
          if (
            (rate && raw.includes(",") && !text.includes(".")) ||
            !fields.shape[name].safeParse(text).success
          ) {
            setInvalid(true);
            // Do not swallow an invalid prefix (e.g. turning "-75" into 75).
            // Never persist an incomplete draft or use it for financial results.
            setDraft({ raw, normalized: value });
            return;
          }
          setInvalid(false);
          const normalized = text === "." ? "" : text;
          setDraft({ raw, normalized });
          onValue(normalized);
        }}
      />
      {invalid && (
        <small role="alert">
          กรอกเลข 0–{rate ? "999.99" : "99,999,999.99"} ทศนิยมไม่เกิน 2 ตำแหน่ง
          ขณะนี้ใช้ค่าเดิม {value || "0"}
        </small>
      )}
    </>
  );
}
