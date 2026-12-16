import { Store } from "lucide-react";
import type { Market } from "../lib/market";

export default function MarketIcon({ market }: { market: Market }) {
  if (market === "general") return <Store size={18} aria-hidden />;
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24">
      {market === "shopee" ? (
        <>
          <path d="M2 6h20l-1 16H3Z" fill="#f54a22" />
          <path
            d="M7.5 7C7.5 0 16.5 0 16.5 7"
            fill="none"
            stroke="#f54a22"
            strokeWidth="1.8"
          />
          <path
            d="M15 10c-5-3-9 2-3 4s2 7-4 4"
            fill="none"
            stroke="white"
            strokeWidth="1.6"
          />
        </>
      ) : market === "lazada" ? (
        <>
          <path d="M1 6l6-3 5 3 5-3 6 3-11 7z" fill="#ff9e00" />
          <path d="M1 6l11 6v10L1 16Z" fill="#ff550b" />
          <path d="M23 6l-11 6v10l11-6Z" fill="#e40076" />
        </>
      ) : (
        <>
          <rect width="24" height="24" rx="6" fill="#111" />
          <path
            id="notePath"
            d="M12 4h3q.3 4 4.5 4v3q-3 0-4.5-1.6V16a5 5 0 1 1-6-5v3a2 2 0 1 0 3 2Z"
            fill="#20e8ed"
            transform="translate(-.8 -.6)"
          />
          <path
            d="M12 4h3q.3 4 4.5 4v3q-3 0-4.5-1.6V16a5 5 0 1 1-6-5v3a2 2 0 1 0 3 2Z"
            fill="#ff2359"
            transform="translate(.8 .6)"
          />
          <path
            d="M12 4h3q.3 4 4.5 4v3q-3 0-4.5-1.6V16a5 5 0 1 1-6-5v3a2 2 0 1 0 3 2Z"
            fill="white"
          />
        </>
      )}
    </svg>
  );
}
