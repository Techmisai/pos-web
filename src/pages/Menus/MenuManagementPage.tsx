import React, { useEffect, useMemo, useState } from "react";
import { useMenuStore } from "@/store/menu.store";
import { useSessionStore } from "@/store/session.store";
import { useCategoryStore } from "@/store/category.store";
import { useSettingsStore } from "@/store/settings.store";
import {
  ExternalMenuMapRow,
  getExternalMenuMap,
} from "@/api/externalMenu.api";
import {
  FiEdit,
  FiTrash2,
  FiSave,
  FiX,
} from "react-icons/fi";
import CategoryManagementSection from "./CategoryManagementSection";

type ExternalMapState = Record<
  string,
  {
    SWIGGY?: string;
    ZOMATO?: string;
  }
>;

const PAGE_SIZE = 8;

export default function MenuManagementPage() {
  const {
    allItems,
    loadAllMenus,
    create,
    update,
    toggle,
    toggleSessionOverride,
    remove,
  } = useMenuStore();

  const {
    parcelPriceInclusive,
    premiumPriceInclusive,
    selfServicePriceInclusive,
    loadParcelPriceInclusive,
    loadPremiumPriceInclusive,
    loadSelfServicePriceInclusive
  } = useSettingsStore();

  const { sessions, loadSessions } = useSessionStore();
  const { categories, loadCategories } = useCategoryStore();

  /* ================= STATE ================= */

  const [sessionFilter, setSessionFilter] = useState("ALL");

  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState<number | "">("");
  const [newParcelPrice, setNewParcelPrice] = useState<number | "">("");
  const [newPremiumPrice, setNewPremiumPrice] = useState<number | "">("");
  const [newSelfServicePrice, setNewSelfServicePrice] = useState<number | "">("");
  const [editSelfServicePrice, setEditSelfServicePrice] = useState<number | "">("");
  const [newSession, setNewSession] = useState("");
  const [newCategoryId, setNewCategoryId] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState<number | "">("");
  const [editParcelPrice, setEditParcelPrice] = useState<number | "">("");
  const [editPremiumPrice, setEditPremiumPrice] = useState<number | "">("");
  const [editSession, setEditSession] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");

  const [externalMap, setExternalMap] = useState<ExternalMapState>({});
  const [page, setPage] = useState(1);

  const [tab, setTab] = useState<"items" | "categories">("items");

  const isCreateValid =
    newName &&
    newPrice !== "" &&
    newSession &&
    newCategoryId;

  const [showExternal, setShowExternal] = useState(false);

  const gridTemplate = `
    2fr
    0.8fr
    ${parcelPriceInclusive ? "0.8fr" : ""}
    ${premiumPriceInclusive ? "0.8fr" : ""}
    ${selfServicePriceInclusive ? "0.8fr" : ""}
    1.3fr
    1.3fr
    ${showExternal ? "0.8fr 0.8fr" : ""}
    80px
    80px
    80px
  `;

  // const gridTemplate = showExternal
  //   ? `
  //     2fr
  //     0.8fr
  //     0.8fr
  //     0.8fr
  //     1.3fr
  //     1.3fr
  //     0.8fr
  //     0.8fr
  //     80px
  //     80px
  //     80px
  //   `
  //   : `
  //     2fr
  //     0.8fr
  //     0.8fr
  //     0.8fr
  //     1.3fr
  //     1.3fr
  //     80px
  //     80px
  //     80px
  //   `;

  /* ================= LOAD ================= */

  useEffect(() => {
    loadAllMenus();
    loadSessions();
    loadCategories();
    loadParcelPriceInclusive();
    loadPremiumPriceInclusive();
    loadSelfServicePriceInclusive();

    getExternalMenuMap().then((res) => {
      const map: ExternalMapState = {};
      res.data.forEach((row: ExternalMenuMapRow) => {
        if (!map[row.menuItemId]) map[row.menuItemId] = {};
        map[row.menuItemId][row.platform] =
          map[row.menuItemId][row.platform]
            ? map[row.menuItemId][row.platform]! +
              "," +
              row.externalItemId
            : row.externalItemId;
      });
      setExternalMap(map);
    });
  }, []);

  /* ================= FILTER ================= */

  const filtered = useMemo(() => {
    return sessionFilter === "ALL"
      ? allItems
      : allItems.filter((i) => i.session === sessionFilter);
  }, [allItems, sessionFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const pagedItems = filtered.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [sessionFilter]);

  /* ================= UI ================= */

  return (
    <div className="menu-container">

      {/* HEADER */}
      <div className="menu-header">
        <h2 className="menu-title">
          {tab === "items" ? "Menu Management" : "Category Management"}
        </h2>

        <div className="menu-header-tabs">
          <button
            className={`menu-tab-btn ${tab === "items" ? "active" : ""}`}
            onClick={() => setTab("items")}
          >
            Items
          </button>

          <button
            className={`menu-tab-btn ${tab === "categories" ? "active" : ""}`}
            onClick={() => setTab("categories")}
          >
            Categories
          </button>
        </div>
      </div>
      
      {tab === "items" && (
        <>
          {/* CREATE */}
          <div className="menu-create-card">

            <div className="menu-create-grid">

              <input
                className="menu-input"
                placeholder="Item name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />

              <input
                className="menu-input"
                type="number"
                placeholder="Price"
                value={newPrice}
                onChange={(e) =>
                  setNewPrice(e.target.value ? Number(e.target.value) : "")
                }
              />

              {/* <input
                className="menu-input"
                type="number"
                placeholder="Parcel Price"
                value={newParcelPrice}
                onChange={(e) =>
                  setNewParcelPrice(
                    e.target.value ? Number(e.target.value) : ""
                  )
                }
              />

              <input
                className="menu-input"
                type="number"
                placeholder="Premium Price"
                value={newPremiumPrice}
                onChange={(e) =>
                  setNewPremiumPrice(
                    e.target.value ? Number(e.target.value) : ""
                  )
                }
              />
              
              {selfServicePriceInclusive && (
                <input
                  className="menu-input"
                  type="number"
                  placeholder="Self Service Price"
                  value={newSelfServicePrice}
                  onChange={(e) =>
                    setNewSelfServicePrice(
                      e.target.value ? Number(e.target.value) : ""
                    )
                  }
                />
              )} */}

              <select
                className="menu-input"
                value={newSession}
                onChange={(e) => setNewSession(e.target.value)}
              >
                <option value="">Select Session</option>
                {sessions.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                className="menu-input"
                value={newCategoryId}
                required
                onChange={(e) => setNewCategoryId(e.target.value)}
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* BUTTON INSIDE GRID */}
              <button
                className="menu-add-btn"
                disabled={!isCreateValid}
                onClick={() => {
                  if (
                    !newName ||
                    newPrice === "" ||
                    !newSession ||
                    !newCategoryId
                  )
                    return;

                  create(
                    newName,
                    Number(newPrice),
                    newSession,
                    newCategoryId,
                    newParcelPrice === ""
                      ? undefined
                      : Number(newParcelPrice),
                    newPremiumPrice === "" ? undefined : Number(newPremiumPrice),
                    newSelfServicePrice === "" ? undefined : Number(newSelfServicePrice),
                  );

                  setNewName("");
                  setNewPrice("");
                  setNewParcelPrice("");
                  setNewPremiumPrice("");
                  setNewSelfServicePrice("");
                  setNewSession("");
                  setNewCategoryId("");
                }}
              >
                Add
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 13 }}>Show External</span>

                <label className="pos-toggle">
                  <input
                    type="checkbox"
                    checked={showExternal}
                    onChange={(e) => setShowExternal(e.target.checked)}
                  />
                  <span className="slider" />
                </label>
              </div>
            </div>
          </div>

          {/* TABLE HEADER */}
          <div className="menu-table-header" style={{ gridTemplateColumns: gridTemplate }}>
            <span>Name</span>
            <span>Price</span>
            {parcelPriceInclusive && <span>Parcel</span>}
            {premiumPriceInclusive && <span>Premium</span>}
            {selfServicePriceInclusive && <span>Self</span>}
            <span>Session</span>
            <span>Category</span>
            {showExternal && (
              <>
                <span>Swiggy</span>
                <span>Zomato</span>
              </>
            )}
            <span>Enabled</span>
            <span>Override</span>
            <span>Actions</span>
          </div>

          {/* TABLE BODY */}
          <div className="menu-table-body pos-scroll">
            {pagedItems.map((item) => {
              const isEditing = editingId === item.id;

              return (
                <div key={item.id} className="menu-table-row" style={{ gridTemplateColumns: gridTemplate }}>

                  {/* NAME */}
                  {isEditing ? (
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  ) : (
                    <span>{item.name} ({item.serialNo})</span>
                  )}

                  {/* PRICE */}
                  {isEditing ? (
                    <input
                      type="number"
                      value={editPrice}
                      onChange={(e) =>
                        setEditPrice(
                          e.target.value ? Number(e.target.value) : ""
                        )
                      }
                    />
                  ) : (
                    <span>₹{item.price}</span>
                  )}

                  {/* PARCEL */}
                  {parcelPriceInclusive && (
                    isEditing ? (
                      <input
                        type="number"
                        value={editParcelPrice}
                        onChange={(e) =>
                          setEditParcelPrice(
                            e.target.value ? Number(e.target.value) : ""
                          )
                        }
                      />
                    ) : (
                      <span>₹{item.parcelPrice ?? "-"}</span>
                    )
                  )}

                  {/* PREMIUM */}
                  {premiumPriceInclusive && (
                    isEditing ? (
                      <input
                        type="number"
                        value={editPremiumPrice}
                        onChange={(e) =>
                          setEditPremiumPrice(
                            e.target.value ? Number(e.target.value) : ""
                          )
                        }
                      />
                    ) : (
                      <span>₹{item.premiumPrice ?? "-"}</span>
                    )
                  )}

                  {selfServicePriceInclusive && (
                    isEditing ? (
                      <input
                        type="number"
                        value={editSelfServicePrice}
                        onChange={(e) =>
                          setEditSelfServicePrice(
                            e.target.value ? Number(e.target.value) : ""
                          )
                        }
                      />
                    ) : (
                      <span>₹{item.selfServicePrice ?? "-"}</span>
                    )
                  )}

                  {/* SESSION */}
                  {isEditing ? (
                    <select
                      style={{ fontSize: 12, padding: "4px 6px" }}
                      value={editSession}
                      onChange={(e) => setEditSession(e.target.value)}
                    >
                      {sessions.map((s) => (
                        <option key={s.id} value={s.name} style={{ fontSize: 5 }}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span style={{ fontSize: 13 }}>{item.session}</span>
                  )}

                  {/* CATEGORY */}
                  {isEditing ? (
                    <select
                      value={editCategoryId}
                      onChange={(e) =>
                        setEditCategoryId(e.target.value)
                      }
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span>{item.category?.name ?? "-"}</span>
                  )}

                  {showExternal && (
                    <>
                      {/* SWIGGY */}
                      {isEditing ? (
                        <input
                          className="external-id-input"
                          value={externalMap[item.id]?.SWIGGY ?? ""}
                          onChange={(e) =>
                            setExternalMap((prev) => ({
                              ...prev,
                              [item.id]: {
                                ...prev[item.id],
                                SWIGGY: e.target.value,
                              },
                            }))
                          }
                        />
                      ) : (
                        <span className="external-id-text">
                          {externalMap[item.id]?.SWIGGY ?? "-"}
                        </span>
                      )}

                      {/* ZOMATO */}
                      {isEditing ? (
                        <input
                          className="external-id-input"
                          value={externalMap[item.id]?.ZOMATO ?? ""}
                          onChange={(e) =>
                            setExternalMap((prev) => ({
                              ...prev,
                              [item.id]: {
                                ...prev[item.id],
                                ZOMATO: e.target.value,
                              },
                            }))
                          }
                        />
                      ) : (
                        <span className="external-id-text">
                          {externalMap[item.id]?.ZOMATO ?? "-"}
                        </span>
                      )}
                    </>
                  )}

                  {/* ENABLE */}
                  <label className="pos-toggle">
                    <input
                      type="checkbox"
                      checked={item.isEnabled}
                      onChange={(e) =>
                        toggle(item.id, e.target.checked)
                      }
                    />
                    <span className="slider" />
                  </label>

                  {/* OVERRIDE */}
                  <label className="pos-toggle">
                    <input
                      type="checkbox"
                      checked={item.sessionOverride}
                      onChange={(e) =>
                        toggleSessionOverride(
                          item.id,
                          e.target.checked
                        )
                      }
                    />
                    <span className="slider" />
                  </label>

                  {/* ACTIONS */}
                  <div className="menu-actions">
                    {isEditing ? (
                      <>
                        <button
                          className="icon-btn success"
                          onClick={async () => {
                            if (editPrice === "") return;

                            await update(item.id, {
                              name: editName,
                              price: Number(editPrice),
                              parcelPrice:
                                editParcelPrice === ""
                                  ? undefined
                                  : Number(editParcelPrice),
                              premiumPrice:
                                editPremiumPrice === ""
                                  ? undefined
                                  : Number(editPremiumPrice),
                              selfServicePrice:
                                editSelfServicePrice === ""
                                  ? undefined
                                  : Number(editSelfServicePrice),
                              session: editSession,
                              categoryId: editCategoryId,
                            });

                            setEditingId(null);
                          }}
                        >
                          <FiSave size={16} />
                        </button>

                        <button
                          className="icon-btn"
                          onClick={() => setEditingId(null)}
                        >
                          <FiX size={16} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="icon-btn"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditName(item.name);
                            setEditPrice(item.price);
                            setEditParcelPrice(item.parcelPrice ?? "");
                            setEditPremiumPrice(item.premiumPrice ?? "");
                            setEditSelfServicePrice(item.selfServicePrice ?? "");
                            setEditSession(item.session);
                            setEditCategoryId(item.categoryId);
                          }}
                        >
                          <FiEdit size={16} />
                        </button>

                        <button
                          className="icon-btn danger"
                          onClick={() => {
                            if (confirm(`Delete ${item.name}?`)) {
                              remove(item.id);
                            }
                          }}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

          {/* PAGINATION */}
          <div className="menu-pagination">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Prev
            </button>
            <span>
              Page {page} / {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
      {tab === "categories" && (
        <CategoryManagementSection />
      )}
    </div>
  );
}