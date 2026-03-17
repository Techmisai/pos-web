import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useMenuStore, useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";
import { MenuItem } from "@/domain";
import { useSettingsStore } from "@/store/settings.store";

function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as any).webkitAudioContext;

    const ctx = new AudioCtx();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "square";
    oscillator.frequency.value = 1200;
    gain.gain.value = 0.08;

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.08);
  } catch {}
}

export function MenuPanel() {
  const { items, loadMenus } = useMenuStore();
  const { addItem, order, togglePremiumMode, premiumMode, toggleSelfServiceMode, selfServiceMode } = useOrderStore();

  const {
    parcelPriceInclusive,
    premiumPriceInclusive,
    selfServicePriceInclusive,
    loadParcelPriceInclusive,
    loadPremiumPriceInclusive,
    loadSelfServicePriceInclusive
  } = useSettingsStore();

  const { reset: resetBilling } = useBillingStore();
  const { selectedTable , reset: resetTable } = useTableStore();

  const [serialInput, setSerialInput] = useState("");
  const [qtyInput, setQtyInput] = useState("");
  const [matchedItem, setMatchedItem] =
    useState<MenuItem | null>(null);

  const serialRef = useRef<HTMLInputElement>(null);
  const qtyRef = useRef<HTMLInputElement>(null);

  const searchTerm = serialInput.trim().toLowerCase();
  const isNameSearch = searchTerm && isNaN(Number(searchTerm));

  const [selectedCategory, setSelectedCategory] =
    useState<string>("All");

  const [showCategories, setShowCategories] = useState(false);

  const isInvalidSerial = serialInput.length > 0 && !matchedItem;

  /* ───────── LOAD MENU ───────── */

  useEffect(() => {
    loadParcelPriceInclusive().catch(() => {
      console.warn("Parcel price setting load failed");
    });
  }, [loadParcelPriceInclusive]);

  useEffect(() => {
    loadPremiumPriceInclusive().catch(() => {
      console.warn("Premium price setting load failed");
    });
  }, [loadPremiumPriceInclusive]);

  useEffect(() => {
    loadSelfServicePriceInclusive().catch(() => {
      console.warn("Self service price setting load failed");
    });
  }, [loadSelfServicePriceInclusive]);

  useEffect(() => {
    loadMenus().catch(() => {
      console.warn("Menu load failed – offline");
    });
  }, [loadMenus]);

  useEffect(() => {
    serialRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!serialInput) {
      setMatchedItem(null);
      return;
    }

    const value = serialInput.trim().toLowerCase();
    const normalizedValue = value.replace(/\s+/g, "");

    let found: MenuItem | undefined;

    const numeric = Number(value);

    if (!Number.isNaN(numeric)) {
      found = items.find((i) => i.serialNo === numeric);
    }
    else {
      found = items.find((i) =>
        i.name
          .toLowerCase()
          .replace(/\s+/g, "")
          .includes(normalizedValue)
      );
    }

    setMatchedItem(found ?? null);
  }, [serialInput, items]);

  /* ───────── ACTIONS ───────── */

  const handleAdd = async (id: string, qty: number) => {
    if (!order) {
      alert("Please select a table first");
      return;
    }

    await addItem(id, qty);
    playBeep();
  };

  const handleEnter = async () => {
    if (!matchedItem) return;

    const qty = Math.max(1, Number(qtyInput) || 1);

    await handleAdd(matchedItem.id, qty);

    setSerialInput("");
    setQtyInput("");
    setMatchedItem(null);
    serialRef.current?.focus();
  };

  const appendDigit = (d: string) => {
    if (document.activeElement === qtyRef.current) {
      setQtyInput((p) =>
        (p === "0" ? d : (p + d)).slice(0, 3)
      );
    } else {
      setSerialInput((p) =>
        (p + d).slice(0, 6)
      );
    }
  };

  const backspace = () => {
    if (document.activeElement === qtyRef.current) {
      setQtyInput((p) => p.slice(0, -1));
    } else {
      setSerialInput((p) => p.slice(0, -1));
    }
  };

  const clearAll = () => {
    setSerialInput("");
    setQtyInput("");
    setMatchedItem(null);
  };

  /* ───────── FILTERING ───────── */

  const orderedItems = useMemo(() => {
    if (!matchedItem) return items;

    return [
      matchedItem,
      ...items.filter((i) => i.id !== matchedItem.id),
    ];
  }, [matchedItem, items]);

  const filteredItems = useMemo(() => {

    if (isNameSearch) {
      const normalizedSearch = searchTerm.replace(/\s+/g, "");

      return items.filter((i) =>
        i.name
          .toLowerCase()
          .replace(/\s+/g, "")
          .includes(normalizedSearch)
      );
    }

    if (selectedCategory === "All") return orderedItems;

    return orderedItems.filter(
      (i) => i.category?.name === selectedCategory
    );

  }, [selectedCategory, orderedItems, items, isNameSearch, searchTerm]);

  const groupedItems = useMemo(() => {
    const map = new Map<string, MenuItem[]>();

    for (const item of filteredItems) {
      const categoryName =
        item.category?.name || "Others";

      if (!map.has(categoryName)) {
        map.set(categoryName, []);
      }

      map.get(categoryName)!.push(item);
    }

    return Array.from(map.entries());
  }, [filteredItems]);

  const categories = useMemo(() => {
    const set = new Set<string>();

    items.forEach((item) => {
      if (item.category?.name) {
        set.add(item.category.name);
      }
    });

    return ["All", ...Array.from(set)];
  }, [items]);

  /* ───────── UI ───────── */

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
      onMouseEnter={() => setShowCategories(true)}
      onMouseLeave={() => setShowCategories(false)}
    >
      {/* HEADER */}
      <div
        style={{
          padding: "16px 12px 8px 12px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <h3 style={{ margin: 0 }}>Menu</h3>

        <div
          style={{
            fontSize: 13,
            opacity: 0.7,
          }}
        >
          ({items.length} Items)
        </div>
      </div>

      {/* CATEGORY BAR */}
      {showCategories && (
        <div
          style={{
            display: "flex",
            gap: 12,
            padding: "8px 12px",
            overflowX: "auto",
          }}
        >
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  flex: "0 0 auto",
                  padding: "8px 20px",
                  borderRadius: 999,
                  border: isActive
                    ? "2px solid #f43f5e"
                    : "1px solid #1f2937",
                  background: isActive
                    ? "linear-gradient(145deg,#881337,#4c0519)"
                    : "#0f172a",
                  color: isActive
                    ? "#ffe4e6"
                    : "#cbd5e1",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
        )}

      {/* MAIN GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 260px",
          gap: 16,
          flex: 1,
          minHeight: 0,
          padding: 12,
        }}
      >
        {/* LEFT MENU */}
        <div
          style={{
            overflowY: "auto",
            paddingRight: 8,
            marginBottom: 70,
          }}
        >
          {groupedItems.map(
            ([categoryName, categoryItems]) => (
              <div
                key={categoryName}
                style={{ marginBottom: 28 }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 14,
                    marginTop: 4,
                    marginBottom: 16,
                    padding: "6px 10px",
                    background: "#1e293b",
                    borderRadius: 8,
                    color: "#facc15",
                    border: "2px solid #facc15",
                  }}
                >
                  {categoryName}
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: 12,
                  }}
                >
                  {categoryItems.map((i) => {
                    const isMatched =
                      matchedItem?.id === i.id;

                  const isParcel =
                    order?.orderType === "QO" &&
                    order?.qoType === "PARCEL";

                    let displayPrice = i.price;

                    if (isParcel && parcelPriceInclusive) {
                      displayPrice = i.parcelPrice ?? i.price;
                    }
                    else if (selfServiceMode && selfServicePriceInclusive) {
                      displayPrice = i.selfServicePrice ?? i.price;
                    }
                    else if (
                      premiumPriceInclusive &&
                      (premiumMode || selectedTable?.isPremium)
                    ) {
                      displayPrice = i.premiumPrice ?? i.price;
                    }

                    return (
                      <button
                        key={i.id}
                        disabled={!i.isEnabled}
                        onClick={() =>
                          handleAdd(i.id, 1)
                        }
                        style={{
                          padding: 10,
                          borderRadius: 12,
                          border: isMatched
                            ? "2px solid #22c55e"
                            : "1px solid #1f2937",
                          background: isMatched
                            ? "linear-gradient(145deg,#052e16,#064e3b)"
                            : "#111827",
                        }}
                      >
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            paddingBottom: 4,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                          title={`#${i.serialNo} - ${i.name}`}
                        >
                          #{i.serialNo} - {i.name}
                        </div>

                        <div
                          style={{
                            color: "#22c55e",
                            fontSize: 13,
                          }}
                        >
                          ₹ {displayPrice}
                          {/* ₹
                          {order?.orderType === "QO" &&
                          order?.qoType === "PARCEL"
                            ? parcelPriceInclusive
                              ? i.parcelPrice ?? i.price
                              : i.price
                            : i.price} */}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>

        {/* RIGHT KEYPAD */}
        <div
          style={{
            background: "#0f172a",
            padding: 10,
            paddingTop: 20,
            borderRadius: 10,
            height: "fit-content",
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            <input
              ref={serialRef}
              placeholder="Item No/Name"
              value={serialInput}
              onChange={(e) =>
                setSerialInput(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();

                  if (!matchedItem) {
                    playBeep();
                    return;
                  }

                  qtyRef.current?.focus();
                  return;
                }

                if (e.key === "Backspace") backspace();
              }}
              style={{
                ...inputStyle,
                border: isInvalidSerial
                  ? "1px solid #f52323"
                  : inputStyle.border,
                background: isInvalidSerial
                  ? "#5a1515"
                  : inputStyle.background,
              }}
            />

            <input
              ref={qtyRef}
              placeholder="Qty"
              value={qtyInput}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setQtyInput(val);
              }}
              onBlur={() => {
                if (!qtyInput) setQtyInput("1");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleEnter();
                  return;
                }

                if (e.key === "Backspace") backspace();
              }}
              style={{ ...inputStyle, width: 70 }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(3, 1fr)",
              gap: 8,
              marginTop: 10,
            }}
          >
            {[1,2,3,4,5,6,7,8,9].map((n) => (
              <button
                key={n}
                style={keypadBtn}
                onClick={() =>
                  appendDigit(String(n))
                }
              >
                {n}
              </button>
            ))}

            <button
              style={keypadBtnDanger}
              onClick={clearAll}
            >
              CLR
            </button>

            <button
              style={keypadBtn}
              onClick={() =>
                appendDigit("0")
              }
            >
              0
            </button>

            <button
              style={{
                ...keypadBtnEnter,
                opacity: matchedItem ? 1 : 0.4,
              }}
              disabled={!matchedItem}
              onClick={handleEnter}
            >
              ⏎
            </button>
          </div>

          {/* SHORTCUT GUIDE */}
          <div
            style={{
              marginTop: 10,
              paddingTop: 25,
              paddingBottom: 25,
              borderTop: "1px solid #1f2937",
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 6,
              fontSize: 13,
              textAlign: "center"
            }}
          >
            {[
              ["Space", "Finish"],
              ["/", "Kitchen"],
              ["*", "Advanced"],
              ["+", "Price Mode"],
              [".", "Order Toggle"],
              ["Enter", "Shift"],
              ["Esc", "Back"],
              ["↑ ↓", "PayMode"],
            ].map(([key,label]) => (
              <div
                key={key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  color: "#94a3b8"
                }}
              >
                <span
                  style={{
                    background: "#020617",
                    border: "1px solid #334155",
                    borderRadius: 4,
                    padding: "1px 6px",
                    fontWeight: 600,
                    color: "#e2e8f0",
                    fontSize: 11
                  }}
                >
                  {key}
                </span>

                <span style={{ fontSize: 11 }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────── STYLES ───────── */

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "8px 10px",
  fontSize: 16,
  borderRadius: 6,
  border: "1px solid #334155",
  background: "#020617",
  color: "#e5e7eb",
};

const keypadBtn: React.CSSProperties = {
  padding: "14px 0",
  fontSize: 18,
  borderRadius: 8,
  border: "1px solid #334155",
  background: "#020617",
  color: "#e5e7eb",
};

const keypadBtnDanger: React.CSSProperties = {
  ...keypadBtn,
  background: "#450a0a",
  border: "1px solid #7f1d1d",
  color: "#fecaca",
};

const keypadBtnEnter: React.CSSProperties = {
  ...keypadBtn,
  background: "#166534",
  border: "1px solid #14532d",
  color: "#dcfce7",
};