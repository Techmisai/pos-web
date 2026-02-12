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
  const { addItem, order } = useOrderStore();

  const {
    parcelPriceInclusive,
    premiumPriceInclusive,
    loadParcelPriceInclusive,
    loadPremiumPriceInclusive
  } = useSettingsStore();

  const { reset: resetBilling } = useBillingStore();
  const { selectedTable , reset: resetTable } = useTableStore();

  const [serialInput, setSerialInput] = useState("");
  const [qtyInput, setQtyInput] = useState("1");
  const [matchedItem, setMatchedItem] =
    useState<MenuItem | null>(null);

  const serialRef = useRef<HTMLInputElement>(null);
  const qtyRef = useRef<HTMLInputElement>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<string>("All");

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

    const serial = Number(serialInput);
    if (Number.isNaN(serial)) return;

    const found = items.find(
      (i) => i.serialNo === serial
    );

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
    setQtyInput("1");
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
      setQtyInput((p) => p.slice(0, -1) || "1");
    } else {
      setSerialInput((p) => p.slice(0, -1));
    }
  };

  const clearAll = () => {
    setSerialInput("");
    setQtyInput("1");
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
    if (selectedCategory === "All") return orderedItems;

    return orderedItems.filter(
      (i) => i.category?.name === selectedCategory
    );
  }, [selectedCategory, orderedItems]);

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
            marginBottom: 70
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
                    gridTemplateColumns:
                      "repeat(auto-fill, 200px)",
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
                    else if (
                      selectedTable?.isPremium &&
                      premiumPriceInclusive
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
            borderRadius: 10,
            height: "fit-content",
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            <input
              ref={serialRef}
              placeholder="Item No"
              value={serialInput}
              onChange={(e) =>
                setSerialInput(
                  e.target.value.replace(/\D/g, "")
                )
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleEnter();
                if (e.key === "Backspace") backspace();
              }}
              style={inputStyle}
            />

            <input
              ref={qtyRef}
              placeholder="Qty"
              value={qtyInput}
              onChange={(e) =>
                setQtyInput(
                  e.target.value.replace(/\D/g, "") ||
                    "1"
                )
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleEnter();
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