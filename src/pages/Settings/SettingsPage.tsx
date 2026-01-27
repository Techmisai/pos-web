import React, { useEffect, useState } from "react";
import { getAllSettings, updateSetting } from "@/api/settings.api";

/* ───────── DEFAULT SHAPE (UI ONLY) ───────── */
const DEFAULT_SETTINGS = {
  gst: {
    enabled: false,
    percentage: 0,
    priceIncludesTax: false,
  },
  system: {
    kitchenEnabled: true,
    syncEnabled: true,
    posLocked: false,
  },
  autoCancel: {
    enabled: true,
    afterHours: 48,
  },
  autoSession: {
    enabled: false,
  },
  receipt: {
    restaurantName: "Hotel",
    gstin: "33AAAAA0000A1Z5",
    header: "Welcome",
    footer: "Thank you!",
    showGstBreakup: true,
  },
};

type SettingsMap = typeof DEFAULT_SETTINGS;

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsMap>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  /* ───────── LOAD SETTINGS ───────── */
  useEffect(() => {
    (async () => {
      const res = await getAllSettings();
      const merged = { ...DEFAULT_SETTINGS };

      for (const s of res.data) {
        switch (s.key) {
          case "gst":
            merged.gst = { ...merged.gst, ...s.value };
            break;

          case "kitchen":
            merged.system.kitchenEnabled = s.value.enabled;
            break;

          case "sync":
            merged.system.syncEnabled = s.value.enabled;
            break;

          case "pos.lock":
            merged.system.posLocked = s.value.enabled;
            break;

          case "autoCancel":
            merged.autoCancel = {
              enabled: true,
              afterHours: s.value.afterHours,
            };
            break;

          case "autoSession":
            merged.autoSession = {
              enabled: s.value.enabled,
            };
            break;

          case "receipt":
            merged.receipt = {
              ...merged.receipt,
              ...s.value,
            };
            break;
        }
      }

      setSettings(merged);
      setLoading(false);
    })();
  }, []);

  /* ───────── SAVE HANDLERS ───────── */

  const save = async (key: "gst" | "receipt") => {
    setSaving(key);
    await updateSetting(key, settings[key]);
    setSaving(null);
    alert("Saved");
  };

  const saveSystem = async () => {
    setSaving("system");

    await updateSetting("kitchen", {
      enabled: settings.system.kitchenEnabled,
    });

    await updateSetting("sync", {
      enabled: settings.system.syncEnabled,
    });

    await updateSetting("pos.lock", {
      enabled: settings.system.posLocked,
      reason: null,
    });

    setSaving(null);
    alert("Saved");
  };

  const saveAutoCancel = async () => {
    setSaving("autoCancel");

    await updateSetting("autoCancel", {
      hours: settings.autoCancel.afterHours,
    });

    setSaving(null);
    alert("Saved");
  };

  const saveAutoSession = async () => {
    setSaving("autoSession");

    await updateSetting("autoSession", {
      enabled: settings.autoSession.enabled,
    });

    setSaving(null);
    alert("Saved");
  };

  if (loading) {
    return (
      <div className="menu-container">
        <h3>Loading settings…</h3>
      </div>
    );
  }

  return (
    <div className="menu-container">
      {/* HEADER */}
      <div className="menu-header">
        <div>
          <h2 className="menu-title">Settings</h2>
          <p className="menu-subtitle">
            Control POS behavior & system rules
          </p>
        </div>
      </div>

      {/* GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
          gap: 16,
        }}
      >
        {/* GST */}
        <Card title="GST / Tax" desc="Tax configuration for billing">
          <Row>
            <Label>Enable GST</Label>
            <Toggle
              checked={settings.gst.enabled}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  gst: { ...s.gst, enabled: v },
                }))
              }
            />
          </Row>

          <Row>
            <Label>GST Percentage</Label>
            <Input
              type="number"
              disabled={!settings.gst.enabled}
              value={settings.gst.percentage}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  gst: { ...s.gst, percentage: Number(v) },
                }))
              }
            />
          </Row>

          <Row>
            <Label>Price Includes Tax</Label>
            <Toggle
              checked={settings.gst.priceIncludesTax}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  gst: { ...s.gst, priceIncludesTax: v },
                }))
              }
            />
          </Row>

          <Save loading={saving === "gst"} onClick={() => save("gst")} />
        </Card>

        {/* SYSTEM */}
        <Card title="System" desc="Core POS switches">
          <Row>
            <Label>Kitchen Enabled</Label>
            <Toggle
              checked={settings.system.kitchenEnabled}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  system: { ...s.system, kitchenEnabled: v },
                }))
              }
            />
          </Row>

          <Row>
            <Label>Cloud Sync</Label>
            <Toggle
              checked={settings.system.syncEnabled}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  system: { ...s.system, syncEnabled: v },
                }))
              }
            />
          </Row>

          <Row danger>
            <Label>POS Locked</Label>
            <Toggle
              checked={settings.system.posLocked}
              onChange={(v) => {
                if (v && !confirm("Lock POS completely?")) return;
                setSettings(s => ({
                  ...s,
                  system: { ...s.system, posLocked: v },
                }));
              }}
            />
          </Row>

          <Save loading={saving === "system"} onClick={saveSystem} />
        </Card>

        {/* AUTO CANCEL (UNCHANGED) */}
        <Card title="Auto Cancel" desc="Cleanup stale orders">
          <Row>
            <Label>Enabled</Label>
            <Toggle
              checked={settings.autoCancel.enabled}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  autoCancel: { ...s.autoCancel, enabled: v },
                }))
              }
            />
          </Row>

          <Row>
            <Label>After Hours</Label>
            <Input
              type="number"
              disabled={!settings.autoCancel.enabled}
              value={settings.autoCancel.afterHours}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  autoCancel: {
                    ...s.autoCancel,
                    afterHours: Number(v),
                  },
                }))
              }
            />
          </Row>

          <Save
            loading={saving === "autoCancel"}
            onClick={saveAutoCancel}
          />
        </Card>

        {/* AUTO SESSION (SEPARATE) */}
        <Card
          title="Auto Session"
          desc="Automatically switch sessions based on timing"
        >
          <Row>
            <Label>Enabled</Label>
            <Toggle
              checked={settings.autoSession.enabled}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  autoSession: { enabled: v },
                }))
              }
            />
          </Row>

          <Save
            loading={saving === "autoSession"}
            onClick={saveAutoSession}
          />
        </Card>
      </div>

      {/* RECEIPT */}
      <div style={{ marginTop: 24 }}>
        <Card title="Receipt" desc="Printed bill layout">
          <Row>
            <Label>Restaurant Name</Label>
            <Input
              value={settings.receipt.restaurantName}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  receipt: {
                    ...s.receipt,
                    restaurantName: v,
                  },
                }))
              }
            />
          </Row>

          <Row>
            <Label>GSTIN</Label>
            <Input
              value={settings.receipt.gstin}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  receipt: { ...s.receipt, gstin: v },
                }))
              }
            />
          </Row>

          <Row>
            <Label>Header</Label>
            <Input
              value={settings.receipt.header}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  receipt: { ...s.receipt, header: v },
                }))
              }
            />
          </Row>

          <Row>
            <Label>Footer</Label>
            <Input
              value={settings.receipt.footer}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  receipt: { ...s.receipt, footer: v },
                }))
              }
            />
          </Row>

          <Row>
            <Label>Show GST Breakup</Label>
            <Toggle
              checked={settings.receipt.showGstBreakup}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  receipt: {
                    ...s.receipt,
                    showGstBreakup: v,
                  },
                }))
              }
            />
          </Row>

          <Save loading={saving === "receipt"} onClick={() => save("receipt")} />
        </Card>
      </div>
    </div>
  );
}

/* ───────── UI COMPONENTS ───────── */

function Card({ title, desc, children }: any) {
  return (
    <div className="menu-card">
      <h3>{title}</h3>
      <p style={{ opacity: 0.6, marginBottom: 12 }}>{desc}</p>
      {children}
    </div>
  );
}

function Row({ children, danger }: any) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
        color: danger ? "#ef4444" : "inherit",
      }}
    >
      {children}
    </div>
  );
}

function Label({ children }: any) {
  return <span style={{ fontWeight: 500 }}>{children}</span>;
}

function Toggle({ checked, onChange }: any) {
  return (
    <label className="pos-toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="slider" />
    </label>
  );
}

function Input({ value, onChange, ...rest }: any) {
  return (
    <input
      {...rest}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ width: 180 }}
    />
  );
}

function Save({ onClick, loading }: any) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{ marginTop: 12, width: "100%" }}
    >
      {loading ? "Saving…" : "Save Changes"}
    </button>
  );
}