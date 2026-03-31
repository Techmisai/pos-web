import React, { useEffect, useState } from "react";
import { getAllSettings, updateSetting } from "@/api/settings.api";
import { QO_TYPE_OPTIONS } from "@/domain";
import { getVersion } from "@/api/settings.api";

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
    syncEnabled: false,
    posLocked: false,
    lockReason: null as string | null,
  },
  autoCancel: {
    afterHours: 10,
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
  qoType: 2,
  classicUi: true,
  parcelPriceInclusive: true,
  premiumPriceInclusive: true,
  selfServicePriceInclusive: true,
  standardParcel: {
    enabled: false,
    percent: 5,
    minimum: 10,
  },
  standardServiceCharge: {
    enabled: false,
    percent: 5,
    minimum: 25,
  },
};

type SettingsMap = typeof DEFAULT_SETTINGS;

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsMap>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [version, setVersion] = useState("");
  
  const clampPercent = (n: any) => Math.min(100, Math.max(0, Number(n) || 0));
  const toNumberOrDefault = (v: any, def: number) => v === "" || v === null || v === undefined ? def : Number(v);

  /* ───────── LOAD SETTINGS ───────── */
  useEffect(() => {
    (async () => {
      const [settingsRes, versionRes] = await Promise.all([
        getAllSettings(),
        getVersion(),
      ]);

      setVersion(versionRes);

      const merged: SettingsMap = JSON.parse(
        JSON.stringify(DEFAULT_SETTINGS)
      );

      for (const s of settingsRes.data) {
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
            merged.qoType = Number(s.value) || 2;
            break;
          case "classicUi":
            merged.classicUi = !!s.value;
            break;
          case "parcelPriceInclusive":
            merged.parcelPriceInclusive = !!s.value;
            break;
          case "premiumPriceInclusive":
            merged.premiumPriceInclusive = !!s.value;
            break;
          case "selfServicePriceInclusive":
            merged.selfServicePriceInclusive = !!s.value;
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

      if (merged.parcelPriceInclusive && merged.standardParcel.enabled) {
        merged.standardParcel.enabled = false;
      }

      setSettings(merged);
      setLoading(false);
    })();
  }, []);

  /* ───────── SAVE HANDLERS ───────── */

  const save = async (key: "gst" | "receipt") => {
    setSaving(key);

    if (key === "gst") {
      await updateSetting("gst", {
        enabled: settings.gst.enabled,
        rate: settings.gst.rate,
        priceIncludesTax: settings.gst.priceIncludesTax,
      });
    }
    else {
      await updateSetting("receipt", settings.receipt);
    }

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
        ? settings.system.lockReason ?? "Locked from POS"
        : null,
    });
    setSaving(null);
    alert("Saved");
  };

  const saveAutoCancel = async () => {
    setSaving("autoCancel");
    await updateSetting("autoCancel", {
      afterHours: toNumberOrDefault(settings.autoCancel.afterHours, 48),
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
  
  const saveQOSettings = async () => {
    try {
      setSaving("qoSettings");
      const parcelInclusive = settings.parcelPriceInclusive;
      const standardParcelEnabled = parcelInclusive
        ? false
        : settings.standardParcel.enabled;

      await Promise.all([
        updateSetting("qoType", settings.qoType),

        updateSetting("classicUi", settings.classicUi),

        updateSetting("parcelPriceInclusive", parcelInclusive),

        updateSetting("premiumPriceInclusive", settings.premiumPriceInclusive),

        updateSetting("selfServicePriceInclusive", settings.selfServicePriceInclusive),

        updateSetting("standardParcel", {
          ...settings.standardParcel,
          enabled: standardParcelEnabled,
          percent: clampPercent(toNumberOrDefault(settings.standardParcel.percent, 0)),
          minimum: toNumberOrDefault(settings.standardParcel.minimum, 0),
        }),

        updateSetting("standardServiceCharge", {
          ...settings.standardServiceCharge,
          percent: clampPercent(toNumberOrDefault(settings.standardServiceCharge.percent, 0)),
          minimum: toNumberOrDefault(settings.standardServiceCharge.minimum, 0),
        }),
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

  const posLocked = settings.system.posLocked;

  return (
    <div className="settings-root pos-scroll">
      {/* HEADER */}
      <div className="settings-header">
        {posLocked && (
          <div style={{
            background: "var(--bg-tertiary)",
            border: "1px solid var(--accent-warning)",
            padding: "10px 14px",
            borderRadius: 6,
            marginBottom: 16,
            color: "var(--accent-warning)",
            fontWeight: 600
          }}>
            POS is currently locked — Unlock from System settings to resume billing
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h2 className="settings-title" style={{ margin: 0 }}>
            Settings
          </h2>

          {version && (
            <span
              style={{
                fontSize: 12,
                opacity: 0.6,
                background: "var(--bg-tertiary)",
                padding: "2px 8px",
                borderRadius: 6,
                fontWeight: 500,
              }}
            >
              v{version} - v1.0.0 (B - F)
            </span>
          )}
        </div>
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
              onChange={(v: any) =>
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
              onChange={(v: any) =>
                setSettings(s => ({
                  ...s,
                  gst: {
                    ...s.gst,
                    rate: Math.min(100, Math.max(0, Number(v) || 0)),
                  },
                }))
              }
            />
          </SettingsRow>

          <SettingsRow label="Price Includes Tax">
            <Toggle
              checked={settings.gst.priceIncludesTax}
              onChange={(v: any) =>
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
              onChange={(v: any) =>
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
              onChange={(v: any) =>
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
              onChange={(v: any) => {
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
              onChange={(v: any) =>
                setSettings(s => ({
                  ...s,
                  autoCancel: { afterHours: v },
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
              onChange={(v: any) =>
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

          <SettingsRow label="Classic UI">
            <div style={{ paddingTop: 8 }}>
              <Toggle
                checked={settings.classicUi}
                onChange={(v: any) =>
                  setSettings(s => ({
                    ...s,
                    classicUi: v,
                  }))
                }
              />
            </div>
          </SettingsRow>

          <SettingsRow label="Parcel Price Inclusive">
            <div style={{ paddingTop: 8 }}>
              <Toggle
                checked={settings.parcelPriceInclusive}
                onChange={(v: any) =>
                  setSettings(s => ({
                    ...s,
                    parcelPriceInclusive: v,
                    standardParcel: {
                      ...s.standardParcel,
                      enabled: v ? false : s.standardParcel.enabled,
                    },
                  }))
                }
              />
            </div>
          </SettingsRow>

          <SettingsRow label="Premium Price Inclusive">
            <div style={{ paddingTop: 8 }}>
              <Toggle
                checked={settings.premiumPriceInclusive}
                onChange={(v: any) =>
                  setSettings(s => ({
                    ...s,
                    premiumPriceInclusive: v,
                  }))
                }
              />
            </div>
          </SettingsRow>

          <SettingsRow label="Self Service Price Inclusive">
            <div style={{ paddingTop: 8 }}>
              <Toggle
                checked={settings.selfServicePriceInclusive}
                onChange={(v: any) =>
                  setSettings(s => ({
                    ...s,
                    selfServicePriceInclusive: v,
                  }))
                }
              />
            </div>
          </SettingsRow>

          <SettingsRow label="Standard Parcel Charge (%)">
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Toggle
                checked={settings.standardParcel.enabled}
                onChange={(v: any) =>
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

              <span style={{ fontSize: 12, opacity: 0.7 }}>Percent %</span>

              {/* Percent */}
              <Input
                type="text"
                inputMode="numeric"
                readOnly={!settings.standardParcel.enabled}
                className={!settings.standardParcel.enabled ? "input-locked" : ""}
                value={
                  clampPercent(settings.standardParcel.percent) === 0
                    ? ""
                    : clampPercent(settings.standardParcel.percent) + "%"
                }
                onChange={(v: string) => {
                  if (!settings.standardParcel.enabled) return;

                  const cleaned = v.replace(/\D/g, "").slice(0,3);
                  const num = cleaned === "" ? "" : Number(cleaned);

                  setSettings(s => ({
                    ...s,
                    standardParcel: {
                      ...s.standardParcel,
                      percent: num === "" ? 0 : num,
                    },
                  }));
                }}
                onBlur={() => {
                  setSettings(s => ({
                    ...s,
                    standardParcel: {
                      ...s.standardParcel,
                      percent: clampPercent(s.standardParcel.percent),
                    },
                  }));
                }}
                style={{ width: 70, textAlign: "left" }}
              />

              <span style={{ fontSize: 12, opacity: 0.7 }}>Min ₹</span>

              {/* Minimum */}
              <Input
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                min={0}
                readOnly={!settings.standardParcel.enabled}
                className={!settings.standardParcel.enabled ? "input-locked" : ""}
                value={settings.standardParcel.minimum}
                onChange={(v: any) => {
                  if (!settings.standardParcel.enabled) return;

                  setSettings(s => ({
                    ...s,
                    standardParcel: {
                      ...s.standardParcel,
                      minimum: v,
                    },
                  }));
                }}
                style={{ width: 80 }}
              />
            </div>
          </SettingsRow>

          <SettingsRow label="Standard Service Charge (%)">
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Toggle
                checked={settings.standardServiceCharge.enabled}
                onChange={(v: any) =>
                  setSettings(s => ({
                    ...s,
                    standardServiceCharge: {
                      ...s.standardServiceCharge,
                      enabled: v,
                    },
                  }))
                }
              />

              <span style={{ fontSize: 12, opacity: 0.7 }}>Percent %</span>

              {/* Percent */}
              <Input
                type="text"
                inputMode="numeric"
                readOnly={!settings.standardServiceCharge.enabled}
                className={!settings.standardServiceCharge.enabled ? "input-locked" : ""}
                value={
                  clampPercent(settings.standardServiceCharge.percent) === 0
                    ? ""
                    : clampPercent(settings.standardServiceCharge.percent) + "%"
                }
                onChange={(v: string) => {
                  if (!settings.standardServiceCharge.enabled) return;

                  const cleaned = v.replace(/\D/g, "").slice(0,3);
                  const num = cleaned === "" ? "" : Number(cleaned);

                  setSettings(s => ({
                    ...s,
                    standardServiceCharge: {
                      ...s.standardServiceCharge,
                      percent: num === "" ? 0 : num,
                    },
                  }));
                }}
                onBlur={() => {
                  setSettings(s => ({
                    ...s,
                    standardServiceCharge: {
                      ...s.standardServiceCharge,
                      percent: clampPercent(s.standardServiceCharge.percent),
                    },
                  }));
                }}
                style={{ width: 70, textAlign: "left" }}
              />

              <span style={{ fontSize: 12, opacity: 0.7 }}>Min ₹</span>

              {/* Minimum */}
              <Input
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                min={0}
                readOnly={!settings.standardServiceCharge.enabled}
                className={!settings.standardServiceCharge.enabled ? "input-locked" : ""}
                value={settings.standardServiceCharge.minimum}
                onChange={(v: any) => {
                  if (!settings.standardServiceCharge.enabled) return;

                  setSettings(s => ({
                    ...s,
                    standardServiceCharge: {
                      ...s.standardServiceCharge,
                      minimum: v,
                    },
                  }));
                }}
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
              onChange={(v: any) =>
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
              onChange={(v: any) =>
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
              onChange={(v: any) =>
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
              onChange={(v: any) =>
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
              onChange={(v: any) =>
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

function Input({ value, onChange, type, ...rest }: any) {
  return (
    <input
      {...rest}
      type={type}
      value={value ?? ""}
      onChange={(e) => {
        const v = e.target.value;

        if (type === "number") {
          // allow empty while typing
          if (v === "") {
            onChange("");
            return;
          }

          const num = Number(v);
          if (!Number.isNaN(num)) onChange(num);
          return;
        }

        onChange(v);
      }}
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