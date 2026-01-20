import { useMenuStore } from "@/store/menu.store";

let menuLoadTriggered = false;

export function getMenuNameById(
  menuItemId: string,
  fallback = "Item"
) {
  const items = useMenuStore.getState().items;
  return items.find((m) => m.id === menuItemId)?.name ?? fallback;
}