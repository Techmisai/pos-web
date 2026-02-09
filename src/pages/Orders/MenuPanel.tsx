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

const PAGE_SIZE = 12;

/* ───────── BEEP SOUND (POS STYLE) ───────── */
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
  } catch {
    // ignore audio errors
  }
}

export function MenuPanel() {
  const { items, loadMenus } = useMenuStore();
  const { addItem, order, reset: resetOrder } =
    useOrderStore();
  const { reset: resetBilling } =
    useBillingStore();
  const { reset: resetTable } =
    useTableStore();

  const [page, setPage] = useState(1);

  /* ───────── QUICK ADD STATES ───────── */
  const [serialInput, setSerialInput] =
    useState("");
  const [qtyInput, setQtyInput] = useState("1");
  const [matchedItem, setMatchedItem] =
    useState<MenuItem | null>(null);

  const serialRef = useRef<HTMLInputElement>(null);
  const qtyRef = useRef<HTMLInputElement>(null);

  /* ───────── LOAD MENU ───────── */
  useEffect(() => {
    loadMenus().catch(() => {
      console.warn("Menu load failed – offline");
    });
  }, [loadMenus]);

  /* ───────── AUTO FOCUS ───────── */
  useEffect(() => {
    serialRef.current?.focus();
  }, []);

  /* ───────── SERIAL MATCH ───────── */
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

  /* ───────── ADD ITEM ───────── */
  const handleAdd = async (
    id: string,
    qty: number
  ) => {
    if (!order) {
      alert("Please select a table first");
      return;
    }

    await addItem(id, qty);
    playBeep(); // 🔊 SUCCESS FEEDBACK
  };

  const handleEnter = async () => {
    if (!matchedItem) return;

    const qty = Math.max(
      1,
      Number(qtyInput) || 1
    );

    await handleAdd(matchedItem.id, qty);

    setSerialInput("");
    setQtyInput("1");
    setMatchedItem(null);
    serialRef.current?.focus();
  };

  /* ───────── KEYPAD HELPERS ───────── */
  const appendDigit = (d: string) => {
    if (
      document.activeElement === qtyRef.current
    ) {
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
    if (
      document.activeElement === qtyRef.current
    ) {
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

  /* ───────── PAGINATION ───────── */
  const paginatedItems = items.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  /* ───────── PRIORITIZE MATCHED ITEM ───────── */
  const orderedItems = useMemo(() => {
    if (!matchedItem) return paginatedItems;
    return [
      matchedItem,
      ...paginatedItems.filter(
        (i) => i.id !== matchedItem.id
      ),
    ];
  }, [matchedItem, paginatedItems]);

  return (
    <div className="menu-container" style={{ height: "100%" }}>
      {/* ───────── HEADER ───────── */}
      <div className="menu-header">
        <div style={{ display: "flex", gap: 10, paddingLeft: 5, paddingTop: 10 }}>
          <h3 className="menu-title">Menu</h3>
          <span className="menu-count">
            ({items.length} Item)
          </span>
        </div>

        {order && (
          <button
            onClick={() => {
              resetOrder();
              resetBilling();
              resetTable();
            }}
          style={{
            padding: "12px 12px",
            borderRadius: 8,
            border: "1px solid #fffb00",
            background: "transparent",
            color: "#e5e7eb",
            cursor: "pointer",
          }}
          >
            ← Back to orders
          </button>
        )}
      </div>

      {/* ───────── MAIN CONTENT ───────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "260px 1fr",
          gap: 16,
          height: "calc(100% - 60px)",
        }}
      >
        {/* ───────── LEFT: KEYPAD ───────── */}
        <div
          style={{
            background: "#0f172a",
            padding: 10,
            borderRadius: 10,
          }}
        >
          {/* INPUTS */}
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
                if (e.key === "Enter")
                  handleEnter();
                if (e.key === "Backspace")
                  backspace();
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
                if (e.key === "Enter")
                  handleEnter();
                if (e.key === "Backspace")
                  backspace();
              }}
              style={{ ...inputStyle, width: 70 }}
            />
          </div>

          {/* KEYPAD */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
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
              onClick={() => appendDigit("0")}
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

        {/* ───────── RIGHT: MENU (SCROLLABLE) ───────── */}
        <div style={{ overflowY: "auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 12,
            }}
          >
            {orderedItems.map((i) => {
              const isMatched =
                matchedItem?.id === i.id;

              return (
                <button
                  key={i.id}
                  disabled={!i.isEnabled}
                  onClick={() =>
                    handleAdd(i.id, 1)
                  }
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    border: isMatched
                      ? "2px solid #22c55e"
                      : "1px solid #1f2937",
                    background: isMatched
                      ? "linear-gradient(145deg,#052e16,#064e3b)"
                      : "#111827",
                    boxShadow: isMatched
                      ? "0 0 12px rgba(34,197,94,0.6)"
                      : "none",
                  }}
                >
                  <div style={{ fontWeight: 700 }}>
                    #{i.serialNo} {i.name}
                  </div>
                  <div style={{ color: "#22c55e" }}>
                    ₹{i.price}
                  </div>
                </button>
              );
            })}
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