import { useState } from "react";

const CATEGORY_ICONS = {
  wallets: "account_balance_wallet",
  electronics: "devices",
  documents: "badge",
  bags: "backpack",
  keys: "key",
  watches: "watch",
  accessories: "watch",
};

export default function ItemImage({ src, alt, category = "", className = "" }) {
  const [failed, setFailed] = useState(false);
  const icon = CATEGORY_ICONS[category.toLowerCase()] || "inventory_2";

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`w-full h-full bg-surface-secondary flex items-center justify-center ${className}`}
    >
      <span
        className="material-symbols-outlined text-[32px] text-warm-accent/80"
        aria-hidden="true"
      >
        {icon}
      </span>
    </div>
  );
}
