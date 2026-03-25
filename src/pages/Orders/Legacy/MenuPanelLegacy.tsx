import React, { useEffect, useMemo, useState } from "react";
import { useMenuStore, useOrderStore } from "@/store";
import { useSettingsStore } from "@/store/settings.store";

export default function MenuPanelLegacy() {
  const { items, loadMenus } = useMenuStore();

  const addItem = useOrderStore((s) => s.addItem);
  const premiumMode = useOrderStore((s) => s.premiumMode);
  const selfServiceMode = useOrderStore((s) => s.selfServiceMode);
  const order = useOrderStore((s) => s.order);

  const {
    parcelPriceInclusive,
    premiumPriceInclusive,
    selfServicePriceInclusive,
    loadParcelPriceInclusive,
    loadPremiumPriceInclusive,
    loadSelfServicePriceInclusive,
  } = useSettingsStore();

  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!items.length) loadMenus();

    loadParcelPriceInclusive();
    loadPremiumPriceInclusive();
    loadSelfServicePriceInclusive();
  }, [
    items.length,
    loadMenus,
    loadParcelPriceInclusive,
    loadPremiumPriceInclusive,
    loadSelfServicePriceInclusive,
  ]);

  const activeItems = useMemo(() => {
    return items.filter((i) => i.isEnabled && i.isActive);
  }, [items]);

  const filtered = useMemo(() => {
    if (!search.trim()) return activeItems;

    const q = search.toLowerCase();

    return activeItems.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        String(i.serialNo).includes(q)
    );
  }, [search, activeItems]);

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

  return (
    <div className="menu-root">
      <div className="menu-header">
        <div className="menu-title">
          Menu ({filtered.length})
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search item / code..."
          className="menu-search"
        />
      </div>

      <div className="menu-grid">
        {filtered.map((item) => (
          <button
            key={item.id}
            onClick={() => addItem(item.id, 1)}
            className="menu-card"
          >
            <div className="menu-code">
              #{item.serialNo}
            </div>

            <div className="menu-name">
              {item.name}
            </div>

            <div className="menu-price">
              ₹{getPrice(item)}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}