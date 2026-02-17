import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FiMenu } from "react-icons/fi";

export function AddonSortableRow({ id, children }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`menu-table-row addon-row ${isDragging ? "dragging" : ""}`}
    >
      <div className="addon-cell drag" {...attributes} {...listeners}>
        <FiMenu size={16} />
      </div>

      {children}
    </div>
  );
}