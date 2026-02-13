import React, { useEffect, useState } from "react";
import { getAllSettings, updateSetting } from "@/api/settings.api";
import { QO_TYPE_OPTIONS } from "@/domain";

/* ───────── DEFAULT SHAPE (MATCHES BACKEND) ───────── */
const DEFAULT_SETTINGS = {
  gst: {
    enabled: false,
    rate: 0,
    priceIncludesTax: false,
    rounding: "NEAREST",
  },
  system: {
    kitchenEnabled: true,
    syncEnabled: true,
    posLocked: false,
    lockReason: null as string | null,
  },
  autoCancel: {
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
  qoType: 1,
  parcelPriceInclusive: true,
  premiumPriceInclusive: true,
  standardParcel: {
    enabled: false,
    percent: 5,
  },
  standardServiceCharge: {
    enabled: false,
    percent: 5,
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
      const merged: SettingsMap = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

      for (const s of res.data) {
        switch (s.key) {
          case "gst":
            merged.gst = { ...merged.gst, ...s.value };
            break;
          case "system":
            merged.system = { ...merged.system, ...s.value };
            break;
          case "autoCancel":
            merged.autoCancel.afterHours =
              Number(s.value?.afterHours) || 48;
            break;
          case "autoSession":
            merged.autoSession.enabled = !!s.value?.enabled;
            break;
          case "receipt":
            merged.receipt = { ...merged.receipt, ...s.value };
            break;
          case "qoType":
            merged.qoType = Number(s.value) || 0;
            break;
          case "parcelPriceInclusive":
            merged.parcelPriceInclusive = !!s.value;
            break;
          case "premiumPriceInclusive":
            merged.premiumPriceInclusive = !!s.value;
            break;
          case "standardParcel":
            merged.standardParcel = {
              ...merged.standardParcel,
              ...s.value,
            };
            break;
          case "standardServiceCharge":
            merged.standardServiceCharge = {
              ...merged.standardServiceCharge,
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
    await updateSetting("system", {
      kitchenEnabled: settings.system.kitchenEnabled,
      syncEnabled: settings.system.syncEnabled,
      posLocked: settings.system.posLocked,
      lockReason: settings.system.posLocked
        ? "Locked by admin"
        : null,
    });
    setSaving(null);
    alert("Saved");
  };

  const saveAutoCancel = async () => {
    setSaving("autoCancel");
    await updateSetting("autoCancel", {
      afterHours: settings.autoCancel.afterHours,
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

  const saveQOType = async () => {
    setSaving("qoType");
    await updateSetting("qoType", settings.qoType);
    setSaving(null);
    alert("Saved");
  };

  const saveParcelPriceInclusive = async () => {
    setSaving("parcelPriceInclusive");
    await updateSetting("parcelPriceInclusive", settings.parcelPriceInclusive);
    setSaving(null);
    alert("Saved");
  };

  const premiumPriceInclusive = async () => {
    setSaving("premiumPriceInclusive");
    await updateSetting("premiumPriceInclusive", settings.premiumPriceInclusive);
    setSaving(null);
    alert("Saved");
  };

  const saveQOSettings = async () => {
    try {
      setSaving("qoSettings");
      await Promise.all([
        updateSetting("qoType", settings.qoType),
        updateSetting("parcelPriceInclusive", settings.parcelPriceInclusive),
        updateSetting("premiumPriceInclusive", settings.premiumPriceInclusive),
        updateSetting("standardParcel", settings.standardParcel),
        updateSetting("standardServiceCharge", settings.standardServiceCharge),
      ]);
      alert("Saved");
    }
    finally {
      setSaving(null);
    }
  };

  if (loading) {
    return (
      <div className="settings-root">
        <h3>Loading settings…</h3>
      </div>
    );
  }

  return (
    <div className="settings-root pos-scroll">
      {/* HEADER */}
      <div className="settings-header">
        <h2 className="settings-title">Settings</h2>
        <p className="settings-subtitle">
          Control POS behavior, billing & automation
        </p>
      </div>

      {/* GRID */}
      <div className="settings-grid">
        {/* GST */}
        <SettingsCard title="GST / Tax" desc="Tax configuration for billing">
          <SettingsRow label="Enable GST">
            <Toggle
              checked={settings.gst.enabled}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  gst: { ...s.gst, enabled: v },
                }))
              }
            />
          </SettingsRow>

          <SettingsRow label="GST Rate (%)">
            <Input
              type="number"
              disabled={!settings.gst.enabled}
              value={settings.gst.rate}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  gst: { ...s.gst, rate: Number(v) },
                }))
              }
            />
          </SettingsRow>

          <SettingsRow label="Price Includes Tax">
            <Toggle
              checked={settings.gst.priceIncludesTax}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  gst: { ...s.gst, priceIncludesTax: v },
                }))
              }
            />
          </SettingsRow>

          <Save
            loading={saving === "gst"}
            onClick={() => save("gst")}
          />
        </SettingsCard>

        {/* SYSTEM */}
        <SettingsCard title="System" desc="Core POS switches">
          <SettingsRow label="Kitchen Enabled">
            <Toggle
              checked={settings.system.kitchenEnabled}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  system: { ...s.system, kitchenEnabled: v },
                }))
              }
            />
          </SettingsRow>

          <SettingsRow label="Cloud Sync">
            <Toggle
              checked={settings.system.syncEnabled}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  system: { ...s.system, syncEnabled: v },
                }))
              }
            />
          </SettingsRow>

          <SettingsRow label="POS Locked" danger>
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
          </SettingsRow>

          <Save
            loading={saving === "system"}
            onClick={saveSystem}
          />
        </SettingsCard>

        {/* AUTO CANCEL */}
        <SettingsCard title="Auto Cancel" desc="Cleanup stale orders">
          <SettingsRow label="After Hours">
            <Input
              type="number"
              value={settings.autoCancel.afterHours}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  autoCancel: { afterHours: Number(v) },
                }))
              }
            />
          </SettingsRow>

          <Save
            loading={saving === "autoCancel"}
            onClick={saveAutoCancel}
          />
        </SettingsCard>

        {/* AUTO SESSION */}
        <SettingsCard
          title="Auto Session"
          desc="Automatically switch sessions"
        >
          <SettingsRow label="Enabled">
            <Toggle
              checked={settings.autoSession.enabled}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  autoSession: { enabled: v },
                }))
              }
            />
          </SettingsRow>

          <Save
            loading={saving === "autoSession"}
            onClick={saveAutoSession}
          />
        </SettingsCard>
      </div>

      {/* RECEIPT */}
      <div className="settings-receipt">

        {/* QO TYPE */}
        <SettingsQOCard
          title="QO Configure & Price Modification"
          desc="Default QO behavior"
        >
          <SettingsRow label="Default QO Type">
            <select
              value={settings.qoType}
              onChange={(e) =>
                setSettings(s => ({
                  ...s,
                  qoType: Number(e.target.value),
                }))
              }
              className="settings-input"
            >
              {QO_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </SettingsRow>

          <SettingsRow label="Parcel Price Inclusive">
            <div style={{ paddingTop: 8 }}>
              <Toggle
                checked={settings.parcelPriceInclusive}
                onChange={(v) =>
                  setSettings(s => ({
                    ...s,
                    parcelPriceInclusive: v,
                    standardParcel: v
                      ? { ...s.standardParcel, enabled: false }
                      : s.standardParcel,
                  }))
                }
              />
            </div>
          </SettingsRow>

          <SettingsRow label="Premium Price Inclusive">
            <div style={{ paddingTop: 8 }}>
              <Toggle
                checked={settings.premiumPriceInclusive}
                onChange={(v) =>
                  setSettings(s => ({
                    ...s,
                    premiumPriceInclusive: v,
                  }))
                }
              />
            </div>
          </SettingsRow>

          <SettingsRow label="Standard Parcel Charge (%)">
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Toggle
                checked={settings.standardParcel.enabled}
                onChange={(v) =>
                  setSettings(s => ({
                    ...s,
                    standardParcel: {
                      ...s.standardParcel,
                      enabled: v,
                    },
                    parcelPriceInclusive: v ? false : s.parcelPriceInclusive,
                  }))
                }
              />

              <Input
                type="number"
                min={0}
                disabled={!settings.standardParcel.enabled}
                value={settings.standardParcel.percent}
                onChange={(v) =>
                  setSettings(s => ({
                    ...s,
                    standardParcel: {
                      ...s.standardParcel,
                      percent: Number(v),
                    },
                  }))
                }
                style={{ width: 80 }}
              />
            </div>
          </SettingsRow>

          <SettingsRow label="Standard Service Charge (%)">
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Toggle
                checked={settings.standardServiceCharge.enabled}
                onChange={(v) =>
                  setSettings(s => ({
                    ...s,
                    standardServiceCharge: {
                      ...s.standardServiceCharge,
                      enabled: v,
                    },
                  }))
                }
              />

              <Input
                type="number"
                min={0}
                disabled={!settings.standardServiceCharge.enabled}
                value={settings.standardServiceCharge.percent}
                onChange={(v) =>
                  setSettings(s => ({
                    ...s,
                    standardServiceCharge: {
                      ...s.standardServiceCharge,
                      percent: Number(v),
                    },
                  }))
                }
                style={{ width: 80 }}
              />
            </div>
          </SettingsRow>
          
          <Save
            loading={saving === "qoSettings"}
            onClick={saveQOSettings}
          />
        </SettingsQOCard>
        
        <SettingsCard title="Receipt" desc="Printed bill layout">
          <SettingsRow label="Restaurant Name">
            <Input
              value={settings.receipt.restaurantName}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  receipt: { ...s.receipt, restaurantName: v },
                }))
              }
            />
          </SettingsRow>

          <SettingsRow label="GSTIN">
            <Input
              value={settings.receipt.gstin}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  receipt: { ...s.receipt, gstin: v },
                }))
              }
            />
          </SettingsRow>

          <SettingsRow label="Header">
            <Input
              value={settings.receipt.header}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  receipt: { ...s.receipt, header: v },
                }))
              }
            />
          </SettingsRow>

          <SettingsRow label="Footer">
            <Input
              value={settings.receipt.footer}
              onChange={(v) =>
                setSettings(s => ({
                  ...s,
                  receipt: { ...s.receipt, footer: v },
                }))
              }
            />
          </SettingsRow>

          <SettingsRow label="Show GST Breakup">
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
          </SettingsRow>

          <Save
            loading={saving === "receipt"}
            onClick={() => save("receipt")}
          />
        </SettingsCard>
      </div>
    </div>
  );
}

/* ───────── UI HELPERS ───────── */

function SettingsCard({ title, desc, children }: any) {
  return (
    <div className="settings-card">
      <h3 className="settings-card-title">{title}</h3>
      <p className="settings-card-desc">{desc}</p>
      {children}
    </div>
  );
}

function SettingsQOCard({ title, desc, children }: any) {
  return (
    <div
      className="settings-card"
      style={{ marginBottom: 24 }}
    >
      <h3 className="settings-card-title">{title}</h3>
      <p className="settings-card-desc">{desc}</p>
      {children}
    </div>
  );
}

function SettingsRow({ label, children, danger }: any) {
  return (
    <div
      className={`settings-row ${danger ? "danger" : ""}`}
    >
      <span>{label}</span>
      {children}
    </div>
  );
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
      className="settings-input"
    />
  );
}

function Save({ onClick, loading }: any) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="settings-save-btn"
    >
      {loading ? "Saving…" : "Save Changes"}
    </button>
  );
}