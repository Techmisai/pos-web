import React, { useMemo, useRef, useState, useEffect } from "react";
import { useMenuStore, useOrderStore, useSettingsStore } from "@/store";

export default function OrderGrid() {
  const { items: menuItems } = useMenuStore();

  const {
    items: orderItems,
    updateItemQty,
    removeItem,
    addItem,
    addCustomItem, 
    premiumMode,
    selfServiceMode,
    order,
  } = useOrderStore();

  const {
    loadParcelPriceInclusive,
    loadPremiumPriceInclusive,
    loadSelfServicePriceInclusive
  } = useSettingsStore();

  useEffect(() => {
    loadParcelPriceInclusive();
    loadPremiumPriceInclusive();
    loadSelfServicePriceInclusive();
  }, []);

  const [code, setCode] = useState("");
  const [qty, setQty] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [isCodeFocused, setIsCodeFocused] = useState(true);
  const [customPrice, setCustomPrice] = useState("");
  const [customName, setCustomName] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const qtyRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const clean = code.trim();

  const activeItems = useMemo(() => {
    return menuItems.filter((i) => i.isEnabled && i.isActive);
  }, [menuItems]);

  const filtered = useMemo(() => {
    if (!clean) return [];

    return activeItems
      .filter(
        (i) =>
          String(i.serialNo).startsWith(clean) ||
          i.name.toLowerCase().includes(clean.toLowerCase())
      )
      .sort((a, b) => {
        const aCode = String(a.serialNo);
        const bCode = String(b.serialNo);

        if (aCode === clean) return -1;
        if (bCode === clean) return 1;

        if (aCode.length !== bCode.length) {
          return aCode.length - bCode.length;
        }

        return Number(aCode) - Number(bCode);
      })
      .slice(0, 6);
  }, [clean, activeItems]);

  const exactMatch = useMemo(() => {
    if (!clean) return null;

    return activeItems.find(
      (i) => String(i.serialNo) === clean
    );
  }, [clean, activeItems]);

  const {
    parcelPriceInclusive,
    premiumPriceInclusive,
    selfServicePriceInclusive
  } = useSettingsStore();

  const isParcel =
      order?.orderType === "QO" &&
      order?.qoType === "PARCEL";

  const getPrice = (item: any) => {
    if (!item) return 0;

    const isParcel =
      order?.orderType === "QO" &&
      order?.qoType === "PARCEL";

    if (isParcel) {
      if (parcelPriceInclusive) {
        return item.parcelPrice ?? item.price;
      }
      return item.price;
    }

    if (selfServiceMode && selfServicePriceInclusive) {
      return item.selfServicePrice ?? item.price;
    }

    if (premiumMode && premiumPriceInclusive) {
      return item.premiumPrice ?? item.price;
    }

    return item.price;
  };

  const groupedItems = useMemo(() => {
    const map = new Map();

    orderItems.forEach((item, index) => {
      const key = [
        item.menuItemId,
        item.price,
        item.priceSource,
      ].join("|");

      if (!map.has(key)) {
        map.set(key, {
          representative: item,
          rows: [],
          qty: 0,
          latestIndex: index,
        });
      }

      const group = map.get(key);

      group.rows.push(item);
      group.qty += item.qty;
      group.latestIndex = index;
    });

    return Array.from(map.values()).sort(
      (a, b) => b.latestIndex - a.latestIndex
    );
  }, [orderItems]);

  useEffect(() => {
    (window as any).focusOrderCodeInput = () => {
      inputRef.current?.focus();
    };
  }, []);

  useEffect(() => {
    setHighlightIndex(0);
    if (!isAdding) {
      setCustomName("");
      setCustomPrice("");
    }
  }, [clean, isAdding]);

  const beep = () => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      osc.frequency.value = 900;
      osc.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.03);
    } catch {}
  };

  const handleAdd = async (id: string, customItemName?: string, customItemPrice?: number) => {
    const quantity = Math.max(1, Number(qty) || 1);

    setIsAdding(true);
    
    try {
      if (id === "0" && customItemName && customItemPrice !== undefined) {
        await addCustomItem(customItemName, customItemPrice, quantity);
        beep();
      }
      else {
        await addItem(id, quantity);
        beep();
      }

      setCode("");
      setQty("");
      setCustomName("");
      setCustomPrice("");
      setHighlightIndex(0);
      
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
    catch (error) {
      alert("Failed to add item. Please check the console for details.");
    }
    finally {
      setIsAdding(false);
    }
  };

  const isCustomItem = clean && !exactMatch;
  const customItemPriceValue = Number(customPrice) || 0;

  const isCustomItemValid = customName.trim() && customPrice && customItemPriceValue > 0;

  return (
    <table className="legacy-table">
      <thead>
        <tr>
          <th style={{ width: 140, color: "var(--text-secondary)" }}>Code</th>
          <th style={{ color: "var(--text-secondary)" }}>Name</th>
          <th style={{ width: 90, color: "var(--text-secondary)" }}>Rate</th>
          <th style={{ width: 120, color: "var(--text-secondary)" }}>Qty</th>
          <th style={{ width: 110, color: "var(--text-secondary)" }}>Amount</th>
          <th style={{ width: 50, color: "var(--text-secondary)" }}></th>
        </tr>
      </thead>

      <tbody>
        {groupedItems.map((g: any) => {
          const item = g.representative;

          const menu = menuItems.find(
            (m) => m.id === item.menuItemId
          );

          return (
            <tr key={g.rows[0].id} className="order-row">
              <td style={{ color: "var(--text-primary)" }}>
                {menu?.serialNo ?? "0"}
              </td>

              <td className="item-name" style={{ color: "var(--text-primary)" }}>
                {menu?.name ?? item.customName}

                {item.priceSource === "PREMIUM" && (
                  <span style={{
                    marginLeft: 6,
                    padding: "1px 6px",
                    borderRadius: 6,
                    fontSize: 11,
                    background: "var(--accent-primary)",
                    color: "#fff",
                    fontWeight: 700
                  }}>
                    ★
                  </span>
                )}

                {item.priceSource === "SELF_SERVICE" && (
                  <span style={{
                    marginLeft: 6,
                    padding: "1px 6px",
                    borderRadius: 6,
                    fontSize: 11,
                    background: "var(--accent-warning)",
                    color: "#fff",
                    fontWeight: 700
                  }}>
                    S
                  </span>
                )}

                {isParcel && (  
                  <span style={{
                    marginLeft: 6,
                    padding: "1px 6px",
                    borderRadius: 6,
                    fontSize: 11,
                    background: "var(--accent-warning)",
                    color: "#fff",
                    fontWeight: 700
                  }}>
                    P
                  </span>
                )}
              </td>

              <td className="price" style={{ color: "var(--accent-primary)" }}>₹{item.price}</td>

              <td>
                <div className="qty-control">
                  <button
                    onClick={() =>
                      updateItemQty(
                        g.rows[g.rows.length - 1].id,
                        -1
                      )
                    }
                    style={{
                      background: "var(--bg-tertiary)",
                      color: "var(--text-primary)",
                    }}
                  >
                    −
                  </button>

                  <span style={{ color: "var(--text-primary)" }}>{g.qty}</span>

                  <button
                    onClick={() =>
                      updateItemQty(item.id, +1)
                    }
                    style={{
                      background: "var(--bg-tertiary)",
                      color: "var(--text-primary)",
                    }}
                  >
                    +
                  </button>
                </div>
              </td>

              <td className="amount" style={{ color: "var(--accent-success)" }}>
                ₹{item.price * g.qty}
              </td>

              <td>
                <button
                  className="remove-btn"
                  onClick={() =>
                    g.rows.forEach((r: any) =>
                      removeItem(r.id)
                    )
                  }
                >
                  ✕
                </button>
              </td>
            </tr>
          );
        })}

        <tr className="entry-row">
          <td
            style={{
              position: "relative",
              overflow: "visible"
            }}
          >
            <input
              ref={inputRef}
              value={code}
              autoFocus
              disabled={isAdding}
              onFocus={() => setIsCodeFocused(true)}
              onBlur={() => setIsCodeFocused(false)}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setHighlightIndex((p) =>
                    Math.min(p + 1, filtered.length - 1)
                  );
                }

                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setHighlightIndex((p) =>
                    Math.max(p - 1, 0)
                  );
                }

                if (e.key === "Tab") {
                  e.preventDefault();
                  if (isCustomItem) {
                    nameRef.current?.focus();
                    setTimeout(() => nameRef.current?.select(), 0);
                  } else {
                    qtyRef.current?.focus();
                    setTimeout(() => qtyRef.current?.select(), 0);
                  }
                }

                if (e.key === "Enter") {
                  e.preventDefault();

                  if (exactMatch) {
                    qtyRef.current?.focus();
                    setTimeout(() => qtyRef.current?.select(), 0);
                    return;
                  }

                  if (filtered.length > 0) {
                    handleAdd(filtered[highlightIndex].id);
                  } 

                  else if (isCustomItem) {
                    nameRef.current?.focus();
                    setTimeout(() => nameRef.current?.select(), 0);
                  }
                }

                if (e.key === "Escape") {
                  setCode("");
                  setCustomName("");
                  setCustomPrice("");
                }
              }}
              className="legacy-input"
              placeholder="Code / Name"
            />

            {isCodeFocused && filtered.length > 0 && (
              <div className="legacy-dropdown">
                {filtered.map((item, index) => (
                  <div
                    key={item.id}
                    onClick={() => handleAdd(item.id)}
                    onMouseEnter={() =>
                      setHighlightIndex(index)
                    }
                    className={`legacy-dropdown-item ${
                      index === highlightIndex
                        ? "active"
                        : ""
                    }`}
                  >
                    <b style={{ color: "inherit" }}>{item.serialNo}</b> - {item.name} - ₹
                    {getPrice(item)}
                  </div>
                ))}
              </div>
            )}
          </td>

          <td className="item-name">
            {exactMatch ? (
              <span style={{ color: "var(--text-primary)" }}>{exactMatch.name}</span>
            ) : isCustomItem ? (
              <input
                ref={nameRef}
                value={customName}
                disabled={isAdding}
                onFocus={(e) => {
                  setIsCodeFocused(false);
                  e.target.select();
                }}
                onChange={(e) => setCustomName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (customName) {
                      priceRef.current?.focus();
                      setTimeout(() => priceRef.current?.select(), 0);
                    }
                  }
                  if (e.key === "Escape") {
                    inputRef.current?.focus();
                  }
                  if (e.key === "Tab") {
                    e.preventDefault();
                    priceRef.current?.focus();
                    setTimeout(() => priceRef.current?.select(), 0);
                  }
                }}
                className="legacy-input"
                placeholder="Enter item name"
                style={{ width: "100%" }}
              />
            ) : clean ? (
              <span className="not-found" style={{ color: "var(--accent-danger)" }}>Not found</span>
            ) : (
              ""
            )}
          </td>

          <td className="price">
            {exactMatch ? (
              <span style={{ color: "var(--accent-primary)" }}>₹{getPrice(exactMatch)}</span>
            ) : isCustomItem ? (
              <input
                ref={priceRef}
                value={customPrice}
                disabled={isAdding}
                onFocus={(e) => {
                  setIsCodeFocused(false);
                  e.target.select();
                }}
                onChange={(e) =>
                  setCustomPrice(
                    e.target.value.replace(/[^0-9.]/g, "")
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (customPrice && customName && clean) {
                      qtyRef.current?.focus();
                      setTimeout(() => qtyRef.current?.select(), 0);
                    }
                  }
                  if (e.key === "Escape") {
                    inputRef.current?.focus();
                  }
                  if (e.key === "Tab") {
                    e.preventDefault();
                    qtyRef.current?.focus();
                    setTimeout(() => qtyRef.current?.select(), 0);
                  }
                }}
                className="legacy-input"
                placeholder="Enter price"
                style={{ width: "100%" }}
              />
            ) : (
              <span style={{ color: "var(--accent-primary)" }}>₹{getPrice(exactMatch)}</span>
            )}
          </td>

          <td>
            <input
              ref={qtyRef}
              value={qty}
              disabled={isAdding}
              onFocus={(e) => {
                setIsCodeFocused(false);
                e.target.select();
              }}
              onChange={(e) =>
                setQty(
                  e.target.value.replace(/[^0-9]/g, "")
                )
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();

                  if (exactMatch) {
                    handleAdd(exactMatch.id);
                    return;
                  }

                  if (filtered.length > 0) {
                    handleAdd(filtered[highlightIndex].id);
                  } else if (isCustomItem && isCustomItemValid) {
                    handleAdd("0", customName, customItemPriceValue);
                  }
                }

                if (e.key === "Escape") {
                  inputRef.current?.focus();
                }

                if (e.key === "Tab" && isCustomItem) {
                  e.preventDefault();
                  nameRef.current?.focus();
                }
              }}
              className="legacy-input"
            />
          </td>

          <td className="amount" style={{ color: "var(--accent-success)" }}>
            ₹
            {isCustomItem
              ? customItemPriceValue * (Number(qty) || 0)
              : getPrice(exactMatch) * (Number(qty) || 0)}
          </td>

          <td></td>
        </tr>
      </tbody>
    </table>
  );
}