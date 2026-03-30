export type ReportType =
  | "orders"
  | "order-items"
  | "bills"
  | "payments"
  | "refunds"
  | "employee-orders";;

type Column = {
  label: string;
  key: string;
  format?: (v: any, row?: any) => string;
};

const dateTime = (v?: string | Date) =>
  v ? new Date(v).toLocaleString() : "—";

const currency = (v?: number) =>
  typeof v === "number" ? `₹${v.toFixed(2)}` : "—";

const durationFromNow = (v?: string | Date) => {
  if (!v) return "—";

  const start = new Date(v).getTime();
  const now = Date.now();

  if (isNaN(start)) return "—";

  const diffMs = now - start;
  const mins = Math.floor(diffMs / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);

  if (months > 0) return `${months} mo`;
  if (days > 0) return `${days} d`;
  if (hours > 0) return `${hours} h`;
  return `${mins} min`;
};

export const REPORT_COLUMNS: Record<ReportType, Column[]> = {
  orders: [
    { label: "Order ID", key: "id" },
    {
      label: "Type",
      key: "orderType",
        format: (_: any, row?: any) =>
          row?.orderType === "QO"
            ? `QO (${row?.qoType ?? "—"})`
            : row?.orderType ?? "—",

    },

    { label: "Status", key: "status" },
    { label: "Employees", key: "employees" },
    { label: "Amount", key: "totalAmount", format: currency },
    { label: "Session", key: "session" },
    { label: "Duration", key: "createdAt", format: durationFromNow },
    { label: "Created At", key: "createdAt", format: dateTime },
  ],

  "order-items": [
    { label: "Order ID", key: "order.id" },
    { label: "Item", key: "menuItem.name" },
    { label: "Qty", key: "qty" },
    { label: "Price", key: "price", format: currency },
    { label: "Order Type", key: "order.orderType" },
    { label: "Status", key: "order.status" },
    { label: "Table", key: "order.tableNo" },
    { label: "Session", key: "order.session" },
    { label: "Created At", key: "order.createdAt", format: dateTime },
  ],

  bills: [
    { label: "Bill ID", key: "billId" },
    { label: "Order ID", key: "order.id" },
    { label: "Status", key: "billStatus" },
    { label: "Total", key: "billTotal", format: currency },
    { label: "Paid", key: "paidAmount", format: currency },
    { label: "Balance", key: "balance", format: currency },
    { label: "Order Type", key: "order.orderType" },
    { label: "Table", key: "order.tableNo" },
    { label: "Session", key: "order.session" },
    { label: "Created At", key: "createdAt", format: dateTime },
  ],

  payments: [
    { label: "Payment ID", key: "id" },
    { label: "Bill ID", key: "billId" },
    { label: "Amount", key: "amount", format: currency },
    { label: "Mode", key: "mode" },
    { label: "Order ID", key: "bill.order.id" },
    { label: "Order Type", key: "bill.order.orderType" },
    { label: "Session", key: "bill.order.session" },
    { label: "Created At", key: "createdAt", format: dateTime },
  ],

  refunds: [
    { label: "Refund ID", key: "refundId" },
    { label: "Amount", key: "amount", format: currency },
    { label: "Mode", key: "mode" },
    { label: "Reason", key: "reason" },
    { label: "Order ID", key: "order.id" },
    { label: "Order Type", key: "order.orderType" },
    { label: "Table", key: "order.tableNo" },
    { label: "Session", key: "order.session" },
    { label: "Bill ID", key: "bill.billId" },
    { label: "Bill Total", key: "bill.billTotal", format: currency },
    { label: "Bill Status", key: "bill.billStatus" },
    { label: "Refunded At", key: "createdAt", format: dateTime },
  ],
  
  "employee-orders": [
    { label: "Employee ID", key: "userId" },
    { label: "Name", key: "name" },
    { label: "Role", key: "role" },
    { label: "Sequence", key: "sequence" },
    { label: "Total Orders", key: "totalOrders" },
    { label: "Subtotal", key: "subtotal", format: currency },
    { label: "GST", key: "gstAmount", format: currency },
    { label: "Total Sales", key: "totalSales", format: currency },
  ],
};