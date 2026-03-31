import React, { useEffect } from "react";
import { useOrderStore } from "@/store";
import { useSettingsStore } from "@/store/settings.store";

type Item = {
  id: string;
  name: string;
  serialNo: number | string;
  price: number;
  premiumPrice?: number | null;
  selfServicePrice?: number | null;
  parcelPrice?: number | null;
};

type Props = {
  items: Item[];
  query: string;
  highlightIndex: number;
  setHighlightIndex: (i: number) => void;
  onSelect: (item: Item) => void;
};

export default function ItemSearchDropdown({
  items,
  query,
  highlightIndex,
  setHighlightIndex,
  onSelect,
}: Props) {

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

  useEffect(() => {
    loadParcelPriceInclusive();
    loadPremiumPriceInclusive();
    loadSelfServicePriceInclusive();
  }, []);

  useEffect(() => {
    setHighlightIndex(0);
  }, [query, setHighlightIndex]);

  if (!query || items.length === 0) return null;

  const getPrice = (item: Item) => {

    const isParcel =
      order?.orderType === "QO" &&
      order?.qoType === "PARCEL";

    if (isParcel) {
      if (parcelPriceInclusive === true) {
        return item.parcelPrice ?? item.price;
      }
      return item.price;
    }

    if (selfServiceMode && selfServicePriceInclusive === true) {
      return item.selfServicePrice ?? item.price;
    }

    if (premiumMode && premiumPriceInclusive === true) {
      return item.premiumPrice ?? item.price;
    }

    return item.price;
  };

  return (
    <div className="legacy-dropdown">

      {items.map((item, index) => (
        <div
          key={item.id}
          onClick={() => onSelect(item)}
          onMouseEnter={() => setHighlightIndex(index)}
          className={`legacy-dropdown-item ${
            index === highlightIndex ? "active" : ""
          }`}
        >

          <div className="dropdown-code">
            #{item.serialNo}
          </div>

          <div className="dropdown-name">
            {item.name}
          </div>

          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--accent-success)",
              marginTop: 2
            }}
          >
            ₹{getPrice(item)}
          </div>

        </div>
      ))}

    </div>
  );
}