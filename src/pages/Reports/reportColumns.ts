export type ReportType =
  | "orders"
  | "order-items"
  | "bills"
  | "payments";

type Column = {
  label: string;
  key: string;              // dot-notation supported
  format?: (v: any) => string;
};

/* ───────────────── FORMATTERS ───────────────── */

const dateTime = (v?: string | Date) =>
  v ? new Date(v).toLocaleString() : "—";

const currency = (v?: number) =>
  typeof v === "number" ? `₹${v}` : "—";

/* ───────────────── COLUMN DEFINITIONS ───────────────── */

export const REPORT_COLUMNS: Record<
  ReportType,
  Column[]
> = {
  /* ───────── ORDERS ───────── */
  orders: [
    { label: "Order ID", key: "id" },
    { label: "Type", key: "orderType" },
    { label: "Status", key: "status" },
    { label: "Table", key: "tableNo" },
    { label: "Session", key: "session" },
    {
      label: "Created At",
      key: "createdAt",
      format: dateTime,
    },
  ],

  /* ───────── ORDER ITEMS ───────── */
  "order-items": [
    { label: "Order ID", key: "order.id" },
    {
      label: "Item",
      key: "menuItem.name",
    },
    { label: "Qty", key: "qty" },
    {
      label: "Price",
      key: "price",
      format: currency,
    },
    {
      label: "Order Type",
      key: "order.orderType",
    },
    {
      label: "Order Status",
      key: "order.status",
    },
    {
      label: "Table",
      key: "order.tableNo",
    },
    {
      label: "Session",
      key: "order.session",
    },
    {
      label: "Created At",
      key: "order.createdAt",
      format: dateTime,
    },
  ],

  /* ───────── BILLS ───────── */
  bills: [
    { label: "Bill ID", key: "billId" },
    {
      label: "Order ID",
      key: "order.id",
    },
    {
      label: "Bill Status",
      key: "billStatus",
    },
    {
      label: "Total",
      key: "billTotal",
      format: currency,
    },
    {
      label: "Paid",
      key: "paidAmount",
      format: currency,
    },
    {
      label: "Balance",
      key: "balance",
      format: currency,
    },
    {
      label: "Order Type",
      key: "order.orderType",
    },
    {
      label: "Table",
      key: "order.tableNo",
    },
    {
      label: "Session",
      key: "order.session",
    },
    {
      label: "Created At",
      key: "createdAt",
      format: dateTime,
    },
  ],

  /* ───────── PAYMENTS ───────── */
  payments: [
    { label: "Payment ID", key: "id" },
    {
      label: "Bill ID",
      key: "billId",
    },
    {
      label: "Amount",
      key: "amount",
      format: currency,
    },
    {
      label: "Mode",
      key: "mode",
    },
    {
      label: "Order ID",
      key: "bill.order.id",
    },
    {
      label: "Order Type",
      key: "bill.order.orderType",
    },
    {
      label: "Session",
      key: "bill.order.session",
    },
    {
      label: "Created At",
      key: "createdAt",
      format: dateTime,
    },
  ],
};