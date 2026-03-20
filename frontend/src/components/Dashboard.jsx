import { useState } from "react"
import { Loading } from "./UI"

// ── 7-Eleven Brand Colors (Neon Edition) ──
const BRAND = {
  green: "#00FF66",
  orange: "#FF6600",
  red: "#FF0033",
  cyan: "#06B6D4",
  purple: "#A855F7",
  slate: "#94A3B8"
}

// ── ✨ Micro Components ──
const GlassChip = ({ label, color }) => (
  <span style={{
    padding: "5px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    background: `${color}15`,
    color: color,
    border: `1px solid ${color}40`,
    boxShadow: `0 0 10px ${color}20`,
    whiteSpace: "nowrap",
    display: "inline-block"
  }}>
    {label}
  </span>
)

// ── ✨ NEW: Risk Line Graph (Sparkline) ──
const RiskSparkline = ({ value, level }) => {
  const colors = { critical: BRAND.red, high: BRAND.orange, medium: BRAND.green, low: BRAND.cyan };
  const c = colors[level?.toLowerCase()] || BRAND.slate;

  // สร้าง Trend History ปลอมๆ ให้กราฟมีมิติ โดยจุดสุดท้ายจะจบที่ค่า value ปัจจุบันเป๊ะๆ
  const pts = [
    Math.max(0, value - 25),
    Math.min(100, value + 10),
    Math.max(0, value - 15),
    Math.min(100, value + 5),
    value
  ];

  const maxH = 30;
  const w = 80;
  const step = w / (pts.length - 1);

  // คำนวณจุด Path ของ SVG
  const points = pts.map((p, i) => `${i * step},${maxH - (p / 100 * maxH)}`).join(" ");
  // Path สำหรับเทสี Gradient ด้านล่างเส้น
  const fillPath = `M 0,${maxH} ` + pts.map((p, i) => `L ${i * step},${maxH - (p / 100 * maxH)}`).join(" ") + ` L ${w},${maxH} Z`;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 140 }}>
      <svg width={w} height={maxH} viewBox={`0 0 ${w} ${maxH}`} style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id={`grad-${value}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c} stopOpacity="0.4" />
            <stop offset="100%" stopColor={c} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* พื้นที่สี Gradient ใต้กราฟ */}
        <path d={fillPath} fill={`url(#grad-${value})`} />
        {/* เส้นกราฟ */}
        <polyline
          points={points}
          fill="none"
          stroke={c}
          strokeWidth="2.5"
          style={{ filter: `drop-shadow(0 0 4px ${c}88)` }}
        />
        {/* จุดปลายกราฟ */}
        <circle cx={w} cy={maxH - (value / 100 * maxH)} r="3.5" fill="#fff" stroke={c} strokeWidth="2" style={{ filter: `drop-shadow(0 0 6px ${c})` }} />
      </svg>
      {/* ตัวเลข Score */}
      <span style={{ fontSize: 14, color: c, fontWeight: 900, width: 28, textAlign: 'right', textShadow: `0 0 8px ${c}66` }}>
        {value}
      </span>
    </div>
  )
}

export default function Dashboard({ inv, summary }) {
  const [hov, setHov] = useState(null)

  if (!inv?.length) return <Loading />

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <style>{`
        .dash-row-content { transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
        .glass-tr:hover .dash-row-content { transform: translateX(6px); }
      `}</style>

      {/* ── ALERT BANNER ── */}
      {summary?.critical > 0 && (
        <div style={{
          padding: "16px 24px",
          borderRadius: 14,
          background: `linear-gradient(90deg, ${BRAND.red}25 0%, rgba(15,23,42,0.5) 100%)`,
          border: `1px solid ${BRAND.red}55`,
          borderLeft: `4px solid ${BRAND.red}`,
          boxShadow: `0 4px 20px ${BRAND.red}20`,
          backdropFilter: "blur(12px)",
          display: "flex", alignItems: "center", gap: 14,
          animation: "fadeDown 0.3s ease"
        }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: `${BRAND.red}33`, display: "flex", alignItems: "center", justifyContent: "center", animation: "pulse 1.5s infinite" }}>
            <span style={{ fontSize: 16, color: BRAND.red }}>⚠</span>
          </div>
          <div>
            <div style={{ fontSize: 15, color: "#fff", fontWeight: 900, letterSpacing: 0.5 }}>ACTION REQUIRED</div>
            <div style={{ fontSize: 13, color: "#CBD5E1", marginTop: 2 }}>พบ <span style={{ color: BRAND.red, fontWeight: 800 }}>{summary.critical} SKU</span> ระดับ Critical — ต้องจัดการภายใน 6 ชั่วโมง</div>
          </div>
        </div>
      )}

      {/* ── MAIN GLASS CARD ── */}
      <div style={{
        background: "rgba(15, 23, 42, 0.45)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: 20,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        overflow: "hidden",
        display: "flex", flexDirection: "column"
      }}>

        {/* Card Header */}
        <div style={{ padding: "24px 28px", borderBottom: "1px solid rgba(255, 255, 255, 0.06)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.02)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 20, color: BRAND.green }}>▤</span>
            <span style={{ fontSize: 18, fontWeight: 900, color: "#F8FAFC", letterSpacing: 0.5 }}>SKU Risk Monitor</span>
          </div>
          <div style={{ fontSize: 13, color: BRAND.green, fontWeight: 800, background: `${BRAND.green}15`, padding: "6px 14px", borderRadius: 20, border: `1px solid ${BRAND.green}40` }}>
            {inv.length} ITEMS · LIVE
          </div>
        </div>

        {/* Table Area */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 850 }}>
            <thead>
              <tr style={{ background: "rgba(0,0,0,0.2)" }}>
                {/* ขยาย Font หัวตารางขึ้นเป็น 12px */}
                {["สินค้า", "หมวด", "Contract", "Stock", "หมดอายุ", "Risk Trend", "กลยุทธ์"].map((h, i) => (
                  <th key={h} style={{
                    padding: "16px 24px", textAlign: "left", fontSize: 12, fontWeight: 800,
                    color: "#94A3B8", textTransform: "uppercase", letterSpacing: 1.5,
                    borderBottom: "1px solid rgba(255,255,255,0.06)", whiteSpace: "nowrap",
                    ...(i === 0 && { paddingLeft: 32 })
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {inv.map(s => {
                const isHovered = hov === s.sku
                const expiryColor = s.hours_to_expiry <= 6 ? BRAND.red : s.hours_to_expiry <= 12 ? BRAND.orange : BRAND.green

                return (
                  <tr
                    key={s.sku}
                    className="glass-tr"
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                      background: isHovered ? "rgba(255,255,255,0.05)" : "transparent",
                      boxShadow: isHovered ? `inset 4px 0 0 ${BRAND.green}` : "inset 4px 0 0 transparent",
                      transition: "all 0.2s ease"
                    }}
                    onMouseEnter={() => setHov(s.sku)}
                    onMouseLeave={() => setHov(null)}
                  >
                    <td style={{ padding: "18px 24px", paddingLeft: 32 }}>
                      <div className="dash-row-content">
                        {/* ขยายชื่อสินค้า 15px */}
                        <div style={{ fontSize: 15, fontWeight: isHovered ? 800 : 600, color: isHovered ? "#fff" : "#E2E8F0", transition: "color 0.2s" }}>{s.product_name}</div>
                        <div style={{ fontSize: 12, color: "#64748B", marginTop: 4, letterSpacing: 0.5 }}>{s.vendor}</div>
                      </div>
                    </td>

                    <td style={{ padding: "18px 24px" }}>
                      {/* ขยายหมวด 13px */}
                      <div className="dash-row-content" style={{ fontSize: 13, color: "#94A3B8", fontWeight: 500 }}>{s.category}</div>
                    </td>

                    <td style={{ padding: "18px 24px" }}>
                      <div className="dash-row-content">
                        <GlassChip
                          label={s.contract_type === "own" ? "Own" : "Consign"}
                          color={s.contract_type === "own" ? BRAND.cyan : BRAND.purple}
                        />
                      </div>
                    </td>

                    <td style={{ padding: "18px 24px" }}>
                      {/* ขยาย Stock 15px */}
                      <div className="dash-row-content" style={{ fontSize: 15, fontWeight: 800, color: "#F8FAFC" }}>
                        {s.stock?.toLocaleString() || 0}
                      </div>
                    </td>

                    <td style={{ padding: "18px 24px" }}>
                      <div className="dash-row-content" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: expiryColor, boxShadow: `0 0 8px ${expiryColor}` }} />
                        {/* ขยายเวลา 14px */}
                        <span style={{ fontSize: 14, fontWeight: 800, color: expiryColor, textShadow: `0 0 10px ${expiryColor}40` }}>
                          {s.hours_to_expiry}h
                        </span>
                      </div>
                    </td>

                    <td style={{ padding: "18px 24px" }}>
                      <div className="dash-row-content">
                        {/* ใส่ Risk Line Graph */}
                        <RiskSparkline value={s.risk_score} level={s.risk_level} />
                      </div>
                    </td>

                    <td style={{ padding: "18px 24px" }}>
                      <div className="dash-row-content">
                        {s.strategy ? (
                          <GlassChip
                            label={s.strategy.label}
                            color={s.strategy.type === "markdown" ? BRAND.orange : BRAND.cyan}
                          />
                        ) : (
                          <span style={{ fontSize: 13, color: "#64748B", fontWeight: 500 }}>—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}