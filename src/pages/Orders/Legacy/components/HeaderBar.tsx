import React, { useEffect, useRef, useState } from "react";
import { useOrderStore } from "@/store";
import { useTableStore } from "@/store/table.store";
import { useBillingStore } from "@/store/billing.store";
import { getUsers } from "@/api/users.api";
import { XCircle } from "lucide-react";

export default function HeaderBar() {
  const order = useOrderStore((s) => s.order);
  const cancelOrder = useOrderStore((s) => s.cancelOrder);
  const resetOrder = useOrderStore((s) => s.reset);
  const setAssignments = useOrderStore((s) => s.setAssignments);

  const premiumMode = useOrderStore((s) => s.premiumMode);
  const selfServiceMode = useOrderStore((s) => s.selfServiceMode);

  const { selectedTable, loadTables, reset: resetTable } = useTableStore();
  const { reset: resetBilling } = useBillingStore();

  const cashierInputRef = useRef<HTMLInputElement>(null);
  const waiterInputRef = useRef<HTMLInputElement>(null);

  const [now, setNow] = useState(new Date());

  const [users, setUsers] = useState<any[]>([]);
  const [cashierSeq, setCashierSeq] = useState("");
  const [waiterSeq, setWaiterSeq] = useState("");

  const [cashierUser, setCashierUser] = useState<any>(null);
  const [waiterUser, setWaiterUser] = useState<any>(null);

  // AUTO FOCUS CASHIER WHEN ORDER LOADS
  useEffect(() => {
    if (order) {
      setTimeout(() => {
        cashierInputRef.current?.focus();
      }, 100);
    }
  }, [order]);

  useEffect(() => {
    async function load() {
      const res = await getUsers();
      setUsers(res);
    }
    load();
  }, []);

  useEffect(() => {
    if (!cashierSeq) {
      setCashierUser(null);
      return;
    }

    const match = users.find(
      (u) =>
        u.sequence === Number(cashierSeq) &&
        u.role === "cashier_manager"
    );

    setCashierUser(match || null);

    if (match && order) {
      setAssignments({ cashierId: match.id });
    }
  }, [cashierSeq, users, order, setAssignments]);

  useEffect(() => {
    if (!waiterSeq) {
      setWaiterUser(null);
      return;
    }

    const match = users.find(
      (u) =>
        u.sequence === Number(waiterSeq) &&
        u.role === "waiter"
    );

    setWaiterUser(match || null);

    if (match && order) {
      setAssignments({ waiterId: match.id });
    }
  }, [waiterSeq, users, order, setAssignments]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!order) return null;

  return (
    <div className="legacy-header">
      <div className="legacy-header-left">
        <div className="header-block primary">
          <span
            className={`value order-id ${
              order.orderType === "QO" &&
              order.qoType === "PARCEL"
                ? "order-parcel"
                : "order-regular"
            }`}
          >
            #{order.id.slice(0, 6)} -{" "}
            {order.orderType === "QO"
              ? order.qoType
              : order.orderType}
          </span>
        </div>

        {selectedTable && (
          <div className="header-block">
            <span className="label">Table</span>
            <span className="value order-table">
              {selectedTable.name}
            </span>
          </div>
        )}

        <div className="header-badges">
          {premiumMode && (
            <span className="badge blue">PREMIUM</span>
          )}
          {selfServiceMode && (
            <span className="badge orange">SELF</span>
          )}
        </div>

        {/* <button
          className="header-cancel-btn"
          onClick={async () => {
            const reason = window.prompt(
              "Cancel order reason?"
            );
            if (!reason) return;

            await cancelOrder(reason);
            resetOrder();
            resetBilling();
            resetTable();
            await loadTables();
          }}
        >
          <XCircle size={16} />
          Cancel Order
        </button> */}
      </div>

      <div className="legacy-header-right">
        <div className="header-user-strip">

          {/* CASHIER INPUT */}
          <div className="assign-chip wide">
            <span className="assign-label">C</span>

            <input
              ref={cashierInputRef}
              value={cashierSeq}
              className={`assign-input ${
                cashierSeq && !cashierUser ? "invalid" : ""
              }`}
              onChange={(e) =>
                setCashierSeq(e.target.value.replace(/\D/g, ""))
              }
              onBlur={() => {
                if (cashierSeq && !cashierUser) {
                  setCashierSeq("");
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();

                  if (!cashierSeq || cashierUser) {
                    waiterInputRef.current?.focus();
                  }
                }
              }}
            />

            <span className="assign-name-inline">
              {cashierUser?.name || ""}
            </span>
          </div>


          {/* WAITER INPUT */}
          <div className="assign-chip wide">
            <span className="assign-label">W</span>

            <input
              ref={waiterInputRef}
              value={waiterSeq}
              className={`assign-input ${
                waiterSeq && !waiterUser ? "invalid" : ""
              }`}
              onChange={(e) =>
                setWaiterSeq(e.target.value.replace(/\D/g, ""))
              }
              onBlur={() => {
                if (waiterSeq && !waiterUser) {
                  setWaiterSeq("");
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();

                  if (!waiterSeq || waiterUser) {
                    setTimeout(() => {
                      (window as any).focusOrderCodeInput?.();
                    }, 50);
                  }
                }
              }}
            />

            <span className="assign-name-inline">
              {waiterUser?.name || ""}
            </span>
          </div>

        </div>

        <div className="header-time">
          <div className="time">
            {now.toLocaleTimeString()}
          </div>
          <div className="date">
            {now.toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
}