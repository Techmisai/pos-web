import React, { useEffect, useState } from "react";
import { useAddonStore } from "@/store/addonType.store";
import { FiEdit, FiTrash2, FiSave, FiX } from "react-icons/fi";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { AddonSortableRow } from "./AddonSortableRow";
import { reorderAddonTypes } from "@/api/addonType.api";

export default function AddonsPage() {
  const { allAddons, loadAllAddons, addAddon, editAddon, toggleAddon, removeAddon } =
    useAddonStore();

  const [newName, setNewName] = useState("");
  const [newAmount, setNewAmount] = useState<number | "">("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState<number | "">("");

  useEffect(() => {
    loadAllAddons();
  }, []);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = async (event: DragEndEvent) => {
    if (editingId) return;

    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = allAddons.findIndex((i) => i.id === active.id);
    const newIndex = allAddons.findIndex((i) => i.id === over.id);

    const reordered = arrayMove(allAddons, oldIndex, newIndex);

    useAddonStore.getState().reorderLocal(reordered);

    reorderAddonTypes(
      reordered.map((a, i) => ({ id: a.id, sortOrder: i }))
    );
  };

  const isCreateValid = newName && newAmount !== "";

  return (
    <div className="menu-container">
      <div className="menu-header">
        <h2 className="menu-title">Addon Management</h2>
      </div>

      <div className="menu-create-card">
        <div className="menu-create-grid" style={{ gridTemplateColumns: "2fr 1fr 120px" }}>
          <input
            className="menu-input"
            placeholder="Addon name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />

          <input
            className="menu-input"
            type="number"
            placeholder="Amount"
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value ? Number(e.target.value) : "")}
          />

          <button
            className="menu-add-btn"
            disabled={!isCreateValid}
            onClick={async () => {
              if (!newName || newAmount === "") return;
              await addAddon(newName, Number(newAmount));
              setNewName("");
              setNewAmount("");
            }}
          >
            Add
          </button>
        </div>
      </div>

      <div className="menu-table-header addon-row header">
        <div className="addon-cell drag" />
        <div className="addon-cell name"><div className="cell-content">Name</div></div>
        <div className="addon-cell amount"><div className="cell-content">Amount</div></div>
        <div className="addon-cell gst"><div className="cell-content">GST</div></div>
        <div className="addon-cell active"><div className="cell-content">Active</div></div>
        <div className="addon-cell actions"><div className="cell-content">Actions</div></div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={allAddons.map((a) => a.id)} strategy={verticalListSortingStrategy}>
          <div className="menu-table-body pos-scroll">

            {allAddons.map((a) => {
              const isEditing = editingId === a.id;

              return (
                <AddonSortableRow key={a.id} id={a.id}>

                  <div className="addon-cell name">
                    <div className="cell-content">
                      {isEditing ? (
                        <input
                          className="row-input"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                        />
                      ) : (
                        a.name
                      )}
                    </div>
                  </div>

                  <div className="addon-cell amount">
                    <div className="cell-content">
                      {isEditing ? (
                        <input
                          className="row-input"
                          type="number"
                          value={editAmount}
                          onChange={(e) =>
                            setEditAmount(e.target.value ? Number(e.target.value) : "")
                          }
                        />
                      ) : (
                        `₹${a.amount}`
                      )}
                    </div>
                  </div>

                  <div className="addon-cell gst">
                    <div className="cell-content">
                      <label className="pos-toggle">
                        <input
                          type="checkbox"
                          checked={a.isGstApplicable}
                          onChange={(e) => editAddon(a.id, { isGstApplicable: e.target.checked })}
                        />
                        <span className="slider" />
                      </label>
                    </div>
                  </div>

                  <div className="addon-cell active">
                    <div className="cell-content">
                      <label className="pos-toggle">
                        <input
                          type="checkbox"
                          checked={a.isActive}
                          onChange={(e) => toggleAddon(a.id, e.target.checked)}
                        />
                        <span className="slider" />
                      </label>
                    </div>
                  </div>

                  <div className="addon-cell actions">
                    <div className="cell-content">
                      {isEditing ? (
                        <>
                          <button
                            className="icon-btn success"
                            onClick={async () => {
                              if (editAmount === "") return;
                              await editAddon(a.id, { name: editName, amount: Number(editAmount) });
                              setEditingId(null);
                            }}
                          >
                            <FiSave size={16} />
                          </button>

                          <button className="icon-btn" onClick={() => setEditingId(null)}>
                            <FiX size={16} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="icon-btn"
                            onClick={() => {
                              setEditingId(a.id);
                              setEditName(a.name);
                              setEditAmount(a.amount);
                            }}
                          >
                            <FiEdit size={16} />
                          </button>

                          <button
                            className="icon-btn danger"
                            onClick={() => {
                              if (confirm(`Delete ${a.name}?`)) removeAddon(a.id);
                            }}
                          >
                            <FiTrash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                </AddonSortableRow>
              );
            })}

          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}