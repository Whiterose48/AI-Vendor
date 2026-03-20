import { useState, useEffect } from "react"
import { api } from "../api"
import { Loading } from "./UI" // เก็บแค่ Loading ไว้ ส่วนตัวอื่นเราจะสร้างแบบ Glassmorphism เอง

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
  <div style={{
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: 800,
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    background: `${color}15`,
    color: color,
    border: `1px solid ${color}40`,
    boxShadow: `0 0 10px ${color}20`,
    whiteSpace: "nowrap",
    display: "flex",
    alignItems: "center",
    gap: 6
  }}>
    <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}` }} />
    {label}
  </div>
)

export default function VendorSim({ branchId }) {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState({})

  useEffect(() => {
    if (!branchId) return
    setData(null)
    api.vendorSim(branchId).then(setData).catch(() => { })
  }, [branchId])

  // ── LOADING STATE ──
  if (!data) return (
    <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
      <Loading />
    </div>
  )

  // ── EMPTY STATE ──
  if (!data.simulations?.length) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", background: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(20px)", borderRadius: 24, border: "1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ fontSize: 40, filter: "grayscale(1) opacity(0.5)", marginBottom: 16 }}>📦</div>
      <div style={{ fontSize: 16, fontWeight: 800, color: "#F8FAFC", letterSpacing: 0.5 }}>All Clear</div>
      <div style={{ fontSize: 13, color: "#94A3B8", marginTop: 4 }}>ไม่มีสินค้า Consignment ที่ต้องจัดการในขณะนี้</div>
    </div>
  )

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <style>{`
        .vs-card {
          background: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-top: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .vs-card:hover:not(.resolved) {
          transform: translateY(-4px);
          border-color: rgba(168, 85, 247, 0.4);
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4), 0 0 20px rgba(168, 85, 247, 0.15);
        }
        .vs-card.resolved {
          opacity: 0.6; filter: grayscale(0.6); transform: scale(0.98);
        }

        .sim-box {
          border-radius: 16px; padding: 20px; position: relative; overflow: hidden;
          border: 1px solid transparent; transition: all 0.2s;
        }
        
        .btn {
          padding: 10px 20px; border-radius: 12px; font-size: 12px; font-weight: 800; letter-spacing: 0.5px;
          cursor: pointer; transition: all 0.2s; border: none; display: flex; alignItems: center; gap: 8px;
        }
        .btn-ghost { background: rgba(255,255,255,0.05); color: #94A3B8; border: 1px solid rgba(255,255,255,0.1); }
        .btn-ghost:hover { background: rgba(255,255,255,0.1); color: #fff; }
        .btn-primary { background: ${BRAND.green}; color: #020617; box-shadow: 0 4px 15px ${BRAND.green}40; }
        .btn-primary:hover { transform: scale(1.05); filter: brightness(1.2); box-shadow: 0 6px 20px ${BRAND.green}66; }
      `}</style>

      {data.simulations.map(s => {
        const sim = s.simulation
        const st = status[s.sku]
        const isResolved = !!st

        // สีของระดับความเสี่ยง
        const riskColors = { critical: BRAND.red, high: BRAND.orange, medium: BRAND.green, low: BRAND.cyan }
        const rColor = riskColors[s.risk_level?.toLowerCase()] || BRAND.slate

        return (
          <div key={s.sku} className={`vs-card ${isResolved ? "resolved" : ""}`}>

            {/* ── HEADER ── */}
            <div style={{ padding: "18px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.02)" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#F8FAFC", marginBottom: 6 }}>{s.product_name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "#94A3B8" }}>
                  <span style={{ color: "#E2E8F0" }}>{s.vendor}</span>
                  <span style={{ color: "rgba(255,255,255,0.1)" }}>|</span>
                  <span style={{ fontWeight: 700, color: "#fff" }}>{s.stock} PCS</span>
                  <span style={{ color: "rgba(255,255,255,0.1)" }}>|</span>
                  <span style={{ fontWeight: 800, color: BRAND.orange, textShadow: `0 0 10px ${BRAND.orange}40` }}>{s.hours_to_expiry}h LEFT</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <GlassChip label={`${s.risk_level} RISK`} color={rColor} />
                <GlassChip label="CONSIGNMENT" color={BRAND.purple} />
              </div>
            </div>

            {/* ── BODY (Simulation Comparison) ── */}
            <div style={{ padding: "24px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>

                {/* กล่องซ้าย: ถ้าไม่ทำอะไร (Loss) */}
                <div className="sim-box" style={{
                  background: `linear-gradient(135deg, ${BRAND.red}15 0%, rgba(0,0,0,0.3) 100%)`,
                  borderLeft: `4px solid ${BRAND.red}`,
                  borderColor: `${BRAND.red}30`
                }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: BRAND.red, marginBottom: 8, letterSpacing: 1, textTransform: "uppercase" }}>
                    🛑 ถ้าไม่ทำอะไร (No Action)
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: BRAND.red, textShadow: `0 0 15px ${BRAND.red}66`, lineHeight: 1 }}>
                    −฿{sim.do_nothing_loss?.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 8, fontWeight: 500 }}>
                    ประเมินมูลค่าสูญเสียจาก <span style={{ color: "#CBD5E1" }}>สินค้าหมดอายุทั้งหมด</span>
                  </div>
                </div>

                {/* กล่องขวา: ถ้า Approve (Gain) */}
                <div className="sim-box" style={{
                  background: `linear-gradient(135deg, ${BRAND.green}15 0%, rgba(0,0,0,0.3) 100%)`,
                  borderLeft: `4px solid ${BRAND.green}`,
                  borderColor: `${BRAND.green}30`
                }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: BRAND.green, marginBottom: 8, letterSpacing: 1, textTransform: "uppercase" }}>
                    ✅ ถ้า Approve Bundle
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: BRAND.green, textShadow: `0 0 15px ${BRAND.green}66`, lineHeight: 1 }}>
                    +฿{sim.action_net_gain?.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 8, fontWeight: 500 }}>
                    หักลบต้นทุนโปรโมชั่นแล้ว <span style={{ color: "#CBD5E1" }}>(−฿{sim.action_margin_cost?.toLocaleString()})</span>
                  </div>
                </div>
              </div>

              {/* ── FOOTER ACTIONS ── */}
              {!st ? (
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                  <button className="btn btn-ghost" onClick={() => setStatus(p => ({ ...p, [s.sku]: "rejected" }))}>
                    ✕ ปฏิเสธ (REJECT)
                  </button>
                  <button className="btn btn-primary" onClick={() => setStatus(p => ({ ...p, [s.sku]: "approved" }))}>
                    ✓ APPROVE PROMOTION
                  </button>
                </div>
              ) : (
                <div style={{
                  padding: "12px 16px", borderRadius: 12, textAlign: "right", fontSize: 13, fontWeight: 800, letterSpacing: 0.5,
                  background: st === "approved" ? `${BRAND.green}15` : `${BRAND.red}10`,
                  color: st === "approved" ? BRAND.green : BRAND.red,
                  border: `1px solid ${st === "approved" ? BRAND.green : BRAND.red}30`,
                }}>
                  {st === "approved" ? "✓ APPROVED — PUSH TO POS SUCCESSFULLY" : "✕ REJECTED — NO ACTION TAKEN"}
                </div>
              )}
            </div>

          </div>
        )
      })}
    </div>
  )
}