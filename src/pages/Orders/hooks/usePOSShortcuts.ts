import { useEffect, useRef } from "react";

type Props = {
  bill: any;
  remaining: number;
  payments: any[];
  PAYMENT_MODES: string[];
  setShowPayments: (v: boolean) => void;
  sendToKitchen: () => void;
  generateBill: () => void;
  addPaymentRow: () => void;
  confirmPayment: () => void;
  goBackToOrders: () => void;
  clearOrderItems: () => void;
  cancelOrder: (reason: string) => void;
  updatePayment: (
    index: number,
    key: string,
    value: any
  ) => void;
  toggleQoType: () => void;
  orderType?: string;
  quickFinishOrder: () => void;
  cyclePriceMode: () => void;
  premiumMode: boolean;
};

export function usePOSShortcuts(props: Props) {
  const stateRef = useRef(props);

  useEffect(() => {
    stateRef.current = props;
  });

  useEffect(() => {

    const playBeep = (
      type: "success" | "error" | "normal" = "normal"
    ) => {
      const ctx = new (window.AudioContext ||
        (window as any).webkitAudioContext)();

      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.connect(gain);
      gain.connect(ctx.destination);

      oscillator.type = "sine";

      if (type === "success") oscillator.frequency.value = 1000;
      else if (type === "error") oscillator.frequency.value = 400;
      else oscillator.frequency.value = 700;

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        ctx.currentTime + 0.1
      );

      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.1);
    };

    const handleKeyDown = (e: KeyboardEvent) => {

    const {
      bill,
      remaining,
      payments,
      PAYMENT_MODES,
      setShowPayments,
      sendToKitchen,
      generateBill,
      addPaymentRow,
      confirmPayment,
      goBackToOrders,
      clearOrderItems,
      cancelOrder,
      updatePayment,
      toggleQoType,
      quickFinishOrder,
      cyclePriceMode
    } = stateRef.current;

      const target = e.target as HTMLElement;

      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT";

      if (e.code === "NumpadDivide") {
        e.preventDefault();
        playBeep();
        sendToKitchen();
        return;
      }

      if (e.code === "NumpadMultiply") {
        e.preventDefault();

        if (!bill) {
          playBeep();
          generateBill();
        } else {
          playBeep("error");
        }

        return;
      }

      if (e.code === "NumpadAdd") {
        e.preventDefault();
        playBeep();
        cyclePriceMode();
        return;
      }

      if (e.key === ".") {
        e.preventDefault();
        playBeep();
        toggleQoType();
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        playBeep();
        goBackToOrders();
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        playBeep("success");
        quickFinishOrder();
        return;
      }

      if (e.key === "-") {
        e.preventDefault();

        const ok = window.confirm("Clear all items?");
        if (!ok) return;

        playBeep();
        clearOrderItems();
        return;
      }

      if (e.key === "Delete") {
        e.preventDefault();

        const reason = window.prompt("Cancel reason?");
        if (!reason) return;

        playBeep("error");
        cancelOrder(reason);
        return;
      }

      if (e.key === "Enter" || e.code === "NumpadEnter") {

        if (!bill) return;

        if (remaining !== 0) {
          playBeep("error");
          return;
        }

        if (!isTyping) {
          e.preventDefault();
          playBeep("success");
          confirmPayment();
        }

        return;
      }

      if (!isTyping && bill && payments.length > 0) {

        if (e.key === "ArrowDown" || e.key === "ArrowUp") {

          e.preventDefault();

          setShowPayments(true);

          const index = 0;
          const currentMode = payments[index].mode;
          const currentIndex =
            PAYMENT_MODES.indexOf(currentMode);

          let newIndex = currentIndex;

          if (e.key === "ArrowDown")
            newIndex =
              (currentIndex + 1) %
              PAYMENT_MODES.length;

          if (e.key === "ArrowUp")
            newIndex =
              (currentIndex - 1 + PAYMENT_MODES.length) %
              PAYMENT_MODES.length;

          updatePayment(
            index,
            "mode",
            PAYMENT_MODES[newIndex]
          );

          playBeep();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };

  }, []);
}