import { useState, useEffect } from "react"
import { api } from "../api"
import { Loading } from "./UI"

const BRAND = {
  green: "#00FF66", orange: "#FF6600", red: "#FF0033",
  cyan: "#06B6D4", purple: "#A855F7", slate: "#94A3B8"
}

const GlassChip = ({ label, color }) => (
  <div style={{
    padding: "4px 12px", borderRadius: "20px", fontSize: "11px", fontWeight: 800,
    letterSpacing: "0.5px", textTransform: "uppercase", background: color + "15",
    color: color, border: "1px solid " + color + "40", whiteSpace: "nowrap",
    display: "flex", alignItems: "center", gap: 6
  }}>
    <span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />
    {label}
  </div>
)

// onApprove(sku, action, sim) — callback ไป App เพื่อ sync state กลาง
export default function VendorSim({ branchId, approvedSkus, onApprove }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!branchId) return
    setData(null)
    api.vendorSim(branchId).then(setData).catch(() => {})
  }, [branchId])

  if (!data) return (
    <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
      <Loading />
    </div>
  )

  if (!data.simulations?.length) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", background: "rgba(15,23,42,0.4)", backdropFilter: "blur(20px)", borderRadius: 24, border: "1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>📦</div>
      <div style={{ fontSize: 16, fontWeight: 800, color: "#F8FAFC" }}>All Clear</div>
      <div style={{ fontSize: 13, color: "#94A3B8", marginTop: 4 }}>ไม่มีสินค้า Consignment ที่ต้องจัดการในขณะนี้</div>
    </div>
  )

  // สรุปยอด approved ทั้งหมด
  const approvedList = data.simulations.filter(s => approvedSkus?.[s.sku] === "approved")
  const totalSaved   = approvedList.reduce((sum, s) => sum + (s.simulation?.action_net_gain || 0), 0)
  const totalAvoided = approvedList.reduce((sum, s) => sum + (s.simulation?.do_nothing_loss || 0), 0)

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <style>{`
        @keyframes slideDown { from { opacity:0; transform:translateY(-8px) } to { opacity:1; transform:none } }
        .vs-card { background:rgba(15,23,42,0.45); backdrop-filter:blur(24px); -webkit-backdrop-filter:blur(24px); border:1px solid rgba(255,255,255,0.08); border-top:1px solid rgba(255,255,255,0.15); border-radius:20px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.2); transition:all 0.3s cubic-bezier(0.4,0,0.2,1); }
        .vs-card:hover:not(.resolved) { transform:translateY(-4px); border-color:rgba(168,85,247,0.4); box-shadow:0 15px 40px rgba(0,0,0,0.4),0 0 20px rgba(168,85,247,0.15); }
        .vs-card.resolved { opacity:0.65; filter:grayscale(0.5); transform:scale(0.99); }
        .sim-box { border-radius:16px; padding:20px; position:relative; overflow:hidden; transition:all 0.2s; }
        .btn { padding:11px 22px; border-radius:12px; font-size:13px; font-weight:800; letter-spacing:0.5px; cursor:pointer; transition:all 0.2s; border:none; display:inline-flex; align-items:center; gap:8px; }
        .btn-ghost { background:rgba(255,255,255,0.05); color:#94A3B8; border:1px solid rgba(255,255,255,0.1); }
        .btn-ghost:hover { background:rgba(255,255,255,0.1); color:#fff; }
        .btn-primary { background:#00FF66; color:#020617; box-shadow:0 4px 15px #00FF6640; font-weight:900; }
        .btn-primary:hover { transform:scale(1.04); filter:brightness(1.15); box-shadow:0 6px 22px #00FF6666; }
      `}</style>

      {/* ── Summary bar (แสดงเมื่อมี approved อย่างน้อย 1 รายการ) ── */}
      {approvedList.length > 0 && (
        <div style={{ padding:"18px 24px", background:"rgba(0,255,102,0.06)", border:"1px solid rgba(0,255,102,0.2)", borderRadius:16, display:"flex", justifyContent:"space-between", alignItems:"center", animation:"slideDown 0.3s ease" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ fontSize:20 }}>✅</span>
            <div>
              <div style={{ fontSize:14, fontWeight:800, color:"#00FF66" }}>Approved {approvedList.length} รายการ</div>
              <div style={{ fontSize:12, color:"#64748B", marginTop:2 }}>ผลการ approve จะปรากฏใน Summary Report</div>
            </div>
          </div>
          <div style={{ display:"flex", gap:32, textAlign:"right" }}>
            <div>
              <div style={{ fontSize:10, color:"#64748B", fontWeight:700, textTransform:"uppercase", letterSpacing:1 }}>กู้คืนได้</div>
              <div style={{ fontSize:18, fontWeight:900, color:"#00FF66" }}>+฿{totalSaved.toLocaleString()}</div>
            </div>
            <div>
              <div style={{ fontSize:10, color:"#64748B", fontWeight:700, textTransform:"uppercase", letterSpacing:1 }}>หลีกเลี่ยงการสูญเสีย</div>
              <div style={{ fontSize:18, fontWeight:900, color:"#FF6600" }}>฿{totalAvoided.toLocaleString()}</div>
            </div>
          </div>
        </div>
      )}

      {data.simulations.map(s => {
        const sim      = s.simulation
        const st       = approvedSkus?.[s.sku]
        const isResolved = !!st
        const riskColors = { critical: BRAND.red, high: BRAND.orange, medium: BRAND.green, low: BRAND.cyan }
        const rColor   = riskColors[s.risk_level?.toLowerCase()] || BRAND.slate

        return (
          <div key={s.sku} className={"vs-card" + (isResolved ? " resolved" : "")}>

            <div style={{ padding:"18px 24px", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", justifyContent:"space-between", alignItems:"center", background:"rgba(255,255,255,0.02)" }}>
              <div>
                <div style={{ fontSize:17, fontWeight:800, color:"#F8FAFC", marginBottom:6 }}>{s.product_name}</div>
                <div style={{ display:"flex", alignItems:"center", gap:10, fontSize:13, color:"#94A3B8" }}>
                  <span style={{ color:"#E2E8F0" }}>{s.vendor}</span>
                  <span style={{ color:"rgba(255,255,255,0.1)" }}>|</span>
                  <span style={{ fontWeight:700, color:"#fff" }}>{s.stock} PCS</span>
                  <span style={{ color:"rgba(255,255,255,0.1)" }}>|</span>
                  <span style={{ fontWeight:800, color:BRAND.orange }}>{s.hours_to_expiry}h LEFT</span>
                </div>
              </div>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap", justifyContent:"flex-end" }}>
                <GlassChip label={s.risk_level + " RISK"} color={rColor} />
                <GlassChip label="CONSIGNMENT" color={BRAND.purple} />
              </div>
            </div>

            <div style={{ padding:"24px" }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
                <div className="sim-box" style={{ background:"linear-gradient(135deg, " + BRAND.red + "15 0%, rgba(0,0,0,0.3) 100%)", borderLeft:"4px solid " + BRAND.red }}>
                  <div style={{ fontSize:11, fontWeight:800, color:BRAND.red, marginBottom:8, letterSpacing:1, textTransform:"uppercase" }}>🛑 ไม่ทำอะไร (No Action)</div>
                  <div style={{ fontSize:30, fontWeight:900, color:BRAND.red, lineHeight:1 }}>−฿{sim.do_nothing_loss?.toLocaleString()}</div>
                  <div style={{ fontSize:12, color:"#94A3B8", marginTop:8 }}>มูลค่าสูญเสียจากสินค้าหมดอายุทั้งหมด</div>
                </div>
                <div className="sim-box" style={{ background:"linear-gradient(135deg, " + BRAND.green + "15 0%, rgba(0,0,0,0.3) 100%)", borderLeft:"4px solid " + BRAND.green }}>
                  <div style={{ fontSize:11, fontWeight:800, color:BRAND.green, marginBottom:8, letterSpacing:1, textTransform:"uppercase" }}>✅ Approve Bundle</div>
                  <div style={{ fontSize:30, fontWeight:900, color:BRAND.green, lineHeight:1 }}>+฿{sim.action_net_gain?.toLocaleString()}</div>
                  <div style={{ fontSize:12, color:"#94A3B8", marginTop:8 }}>หักต้นทุนโปรโมชั่นแล้ว <span style={{ color:"#CBD5E1" }}>(−฿{sim.action_margin_cost?.toLocaleString()})</span></div>
                </div>
              </div>

              {!st ? (
                <div style={{ display:"flex", justifyContent:"flex-end", gap:12 }}>
                  <button type="button" className="btn btn-ghost"
                    onClick={() => { if (onApprove) onApprove(s.sku, "rejected", sim); else console.warn("onApprove prop missing") }}>
                    ✕ ปฏิเสธ (REJECT)
                  </button>
                  <button type="button" className="btn btn-primary"
                    onClick={() => { if (onApprove) onApprove(s.sku, "approved", sim); else console.warn("onApprove prop missing") }}>
                    ✓ APPROVE PROMOTION
                  </button>
                </div>
              ) : (
                <div style={{ padding:"14px 18px", borderRadius:12, textAlign:"right", fontSize:14, fontWeight:800, animation:"slideDown 0.3s ease", background: st === "approved" ? BRAND.green + "15" : BRAND.red + "10", color: st === "approved" ? BRAND.green : BRAND.red, border:"1px solid " + (st === "approved" ? BRAND.green : BRAND.red) + "30" }}>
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