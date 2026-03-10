import { createOrder } from "@/api/orders.api";
import { useOrderStore } from "@/store";
import { QOType } from "@/domain";

export async function loadOrCreateQOOrder(qoType: QOType) {
  const store = useOrderStore.getState();

  await store.loadActiveOrders();

  const orders = useOrderStore.getState().activeOrders;

  const emptyOrder = orders.find(
    (o: any) =>
      o.orderType === "QO" &&
      o.qoType === qoType &&
      o.status === "CREATED" &&
      (o.items?.length ?? 0) === 0
  );

  if (emptyOrder) {
    await store.loadOrderWithBill(emptyOrder.id);
    return;
  }

  const res = await createOrder("QO", undefined, qoType);

  await store.loadOrderWithBill(res.data.id);
}