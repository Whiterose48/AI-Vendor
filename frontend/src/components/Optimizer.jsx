import { useState } from "react"

const BRAND = {
  green: "#00FF66", orange: "#FF6600", red: "#FF0033",
  cyan: "#06B6D4", purple: "#A855F7", slate: "#94A3B8"
}

// ── RiskScorePanel — ใช้ข้อมูล risk_score จาก backend โดยตรง ──
function RiskScorePanel({ item }) {
  if (!item) return null

  const pct   = item.risk_score ?? 0
  const prob  = pct / 100
  const color = pct >= 80 ? "#FF0033" : pct >= 60 ? "#FF6600" : pct >= 40 ? "#FFB800" : "#00FF66"
  const label = pct >= 80 ? "CRITICAL" : pct >= 60 ? "HIGH RISK" : pct >= 40 ? "MODERATE" : "LOW RISK"
  const R     = 34
  const C     = 2 * Math.PI * R
  const dash  = (prob * C).toFixed(1)

  // ── คำนวณจาก fields จริงที่มาจาก backend ──────────────────
  // stock        = จำนวนสินค้าในคลังปัจจุบัน
  // daily_sales  = ยอดขายเฉลี่ยต่อวัน (คำนวณจาก sell_rate * 24 ใน backend)
  // hours_to_expiry = ชั่วโมงที่เหลือก่อนหมดอายุ
  // days_to_expiry  = แปลงเป็นวัน (ทศนิยม 1 ตำแหน่ง)
  // days_of_stock   = สต็อกเพียงพอกี่วัน = stock / daily_sales
  // surplus_days    = ส่วนเกิน = days_of_stock - days_to_expiry (บวก = ขายไม่ทัน)

  const dailySales   = item.daily_sales ?? (item.sell_rate ?? 0) * 24
  const daysToExpiry = item.hours_to_expiry / 24
  const daysOfStock  = dailySales > 0 ? item.stock / dailySales : 999
  const surplusDays  = daysOfStock - daysToExpiry   // บวก = ขายไม่ทัน, ลบ = ขายทัน

  // stock impact
  const stockImpact = surplusDays > 1 ? "high" : surplusDays > 0 ? "medium" : "low"
  const stockBar    = surplusDays > 1 ? "90%" : surplusDays > 0 ? "55%" : "20%"

  // expiry impact
  const expImpact = daysToExpiry < 0.5 ? "high" : daysToExpiry < 1 ? "medium" : "low"
  const expBar    = daysToExpiry < 0.5 ? "88%" : daysToExpiry < 1 ? "52%" : "22%"

  // sales velocity impact (ยิ่งขายช้า ยิ่งเสี่ยง)
  const velRatio  = dailySales > 0 ? item.stock / dailySales : 99
  const velImpact = velRatio > 2 ? "high" : velRatio > 1 ? "medium" : "low"
  const velBar    = velRatio > 2 ? "82%" : velRatio > 1 ? "50%" : "18%"

  const factors = [
    {
      factor: "ยอดในคลัง vs ขายต่อวัน",
      sub:    item.stock + " ชิ้น ÷ " + dailySales.toFixed(1) + " ชิ้น/วัน",
      impact: stockImpact,
      bar:    stockBar,
    },
    {
      factor: "วันหมดอายุ",
      sub:    daysToExpiry >= 1
                ? daysToExpiry.toFixed(1) + " วัน (" + item.hours_to_expiry.toFixed(0) + " ชม.)"
                : item.hours_to_expiry.toFixed(1) + " ชม. เหลือ",
      impact: expImpact,
      bar:    expBar,
    },
    {
      factor: "Sell Velocity",
      sub:    surplusDays > 0
                ? "ขายไม่ทัน +" + surplusDays.toFixed(1) + " วัน"
                : "ขายทัน (" + Math.abs(surplusDays).toFixed(1) + " วันเหลือ)",
      impact: velImpact,
      bar:    velBar,
    },
  ]

  return (
    <div style={{ padding:"16px 18px", background:"rgba(0,0,0,0.3)", borderRadius:14, border:"1px solid " + color + "30" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ fontSize:13, fontWeight:700, color:"#CBD5E1", letterSpacing:0.5 }}>AI Waste Risk Score</span>
          <span style={{ fontSize:11, padding:"3px 9px", borderRadius:5, background:"rgba(0,255,102,0.15)", color:"#00FF66", fontWeight:700 }}>MODEL</span>
        </div>
        <span style={{ fontSize:14, fontWeight:900, color:color, textShadow:"0 0 10px " + color + "80" }}>{label}</span>
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:20 }}>
        <div style={{ position:"relative", flexShrink:0 }}>
          <svg width={86} height={86} style={{ transform:"rotate(-90deg)" }}>
            <circle cx={43} cy={43} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={8} />
            <circle cx={43} cy={43} r={R} fill="none" stroke={color} strokeWidth={8}
              strokeDasharray={dash + " " + C} strokeLinecap="round"
              style={{ filter:"drop-shadow(0 0 6px " + color + ")" }} />
          </svg>
          <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
            <span style={{ fontSize:26, fontWeight:900, color:color, lineHeight:1 }}>{pct}</span>
            <span style={{ fontSize:11, color:"#64748B", fontWeight:600 }}>/ 100</span>
          </div>
        </div>

        <div style={{ flex:1, display:"flex", flexDirection:"column", gap:8 }}>
          {factors.map(function(f, i) {
            var bc = f.impact === "high" ? "#FF0033" : f.impact === "medium" ? "#FF6600" : "#00FF66"
            return (
              <div key={i}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:2 }}>
                  <span style={{ fontSize:13, color:"#E2E8F0", fontWeight:600 }}>{f.factor}</span>
                  <span style={{ fontSize:12, color:bc, fontWeight:900 }}>{f.impact.toUpperCase()}</span>
                </div>
                {f.sub && (
                  <div style={{ fontSize:12, color:"#64748B", marginBottom:4, fontFamily:"monospace" }}>{f.sub}</div>
                )}
                <div style={{ height:5, background:"rgba(255,255,255,0.08)", borderRadius:3 }}>
                  <div style={{ width:f.bar, height:"100%", background:bc, borderRadius:3, boxShadow:"0 0 8px " + bc }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, color }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
      <div style={{ fontSize:12, color:"#94A3B8", fontWeight:700, letterSpacing:0.5, textTransform:"uppercase" }}>{label}</div>
      <div style={{ fontSize:22, fontWeight:900, color: color || "#F8FAFC", fontFamily:"monospace" }}>{value}</div>
    </div>
  )
}

function GlassBadge({ level }) {
  var colors = { critical: BRAND.red, high: BRAND.orange, medium: BRAND.green, low: BRAND.cyan }
  var c = colors[(level || "").toLowerCase()] || BRAND.slate
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, background:"linear-gradient(90deg, " + c + "15 0%, transparent 100%)", padding:"6px 14px", borderRadius:8, borderLeft:"3px solid " + c }}>
      <span style={{ width:6, height:6, borderRadius:"50%", background:c, animation:"pulse 2s infinite" }} />
      <span style={{ fontSize:13, fontWeight:800, color:c, textTransform:"uppercase", letterSpacing:0.5 }}>{level} RISK</span>
    </div>
  )
}

export default function Optimizer({ recs, executedSkus, onExecute }) {
  // ใช้ executedSkus จาก App เป็น source of truth
  // ถ้าไม่มี prop ส่งมา fallback เป็น local state
  var donePair = useState({})
  var localDone = donePair[0]
  var setLocalDone = donePair[1]
  var done = Object.assign({}, localDone, executedSkus || {})

  if (!recs || !recs.length) return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"80px 20px", background:"rgba(15,23,42,0.4)", backdropFilter:"blur(20px)", borderRadius:24, border:"1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ fontSize:48, marginBottom:20 }}>✨</div>
      <div style={{ fontSize:18, fontWeight:800, color:"#F8FAFC" }}>System Optimized</div>
      <div style={{ fontSize:14, color:"#94A3B8", marginTop:6 }}>ไม่มีรายการสินค้าที่ต้องจัดการกลยุทธ์ในขณะนี้</div>
    </div>
  )

  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(380px, 1fr))", gap:24 }}>
      <style>{"\
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }\
        .opt-card { background:rgba(15,23,42,0.45); backdrop-filter:blur(24px); -webkit-backdrop-filter:blur(24px); border:1px solid rgba(255,255,255,0.08); border-top:1px solid rgba(255,255,255,0.15); border-radius:20px; overflow:hidden; transition:all 0.3s ease; box-shadow:0 10px 30px rgba(0,0,0,0.2); display:flex; flex-direction:column; }\
        .opt-card:hover:not(.approved) { transform:translateY(-6px); box-shadow:0 20px 40px rgba(0,0,0,0.4); }\
        .opt-card.approved { opacity:0.6; filter:grayscale(0.7); }\
        .opt-strat-box { border-radius:14px; padding:20px; background:rgba(0,0,0,0.2); border:1px solid rgba(255,255,255,0.05); position:relative; }\
        .strat-tag { position:absolute; top:-12px; left:20px; padding:4px 14px; border-radius:6px; font-size:12px; font-weight:800; color:#fff; letter-spacing:0.5px; text-transform:uppercase; }\
        .opt-btn { width:100%; padding:14px 20px; border-radius:12px; font-size:15px; font-weight:900; letter-spacing:1px; text-transform:uppercase; cursor:pointer; transition:all 0.2s ease; border:none; display:flex; justify-content:center; align-items:center; gap:10px; }\
        .opt-btn.done { background:rgba(255,255,255,0.05); color:#94A3B8; border:1px solid rgba(255,255,255,0.1); cursor:not-allowed; }\
      "}</style>

      {recs.map(function(s) {
        var st  = s.strategy
        var isB = st && st.type === "bundle"
        var ok  = done[s.sku]
        var col = isB ? BRAND.cyan : BRAND.orange

        return (
          <div key={s.sku} className={"opt-card" + (ok ? " approved" : "")}>

            <div style={{ padding:"20px 24px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
              <GlassBadge level={s.risk_level} />
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <span style={{ fontSize:14, fontWeight:900, color:BRAND.red }}>{s.hours_to_expiry}h LEFT</span>
                <span style={{ color:"rgba(255,255,255,0.15)" }}>|</span>
                <span style={{ fontSize:14, fontWeight:700, color:"#CBD5E1" }}>{s.stock} PCS</span>
              </div>
            </div>

            <div style={{ padding:"24px", display:"flex", flexDirection:"column", gap:16, flex:1 }}>

              <div>
                <div style={{ fontSize:20, fontWeight:900, color:"#fff", marginBottom:8, lineHeight:1.3 }}>{s.product_name}</div>
                <div style={{ display:"flex", alignItems:"center", gap:8, fontSize:14, color:"#94A3B8", flexWrap:"wrap" }}>
                  <span style={{ color:"#CBD5E1" }}>{s.vendor}</span>
                  <span>·</span>
                  <span>฿{s.unit_price}</span>
                  <span>·</span>
                  <span style={{ color: s.contract_type === "own" ? BRAND.green : BRAND.purple, fontWeight:800 }}>
                    {s.contract_type === "own" ? "OWN" : "CONSIGN"}
                  </span>
                </div>
              </div>

              <RiskScorePanel item={s} />

              {st && (
                <div className="opt-strat-box">
                  <div className="strat-tag" style={{ background: col }}>
                    {isB ? "BUNDLE PROMOTION" : "MARKDOWN CLEARANCE"}
                  </div>
                  {isB && st.bundle_with && (
                    <div style={{ fontSize:13, color:"#CBD5E1", marginBottom:16, paddingTop:10 }}>
                      <span style={{ color:"#64748B" }}>Pair with: </span>
                      <span style={{ fontWeight:800, color:"#fff" }}>{st.bundle_with}</span>
                    </div>
                  )}
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16, paddingTop: isB && st.bundle_with ? 0 : 10 }}>
                    <Stat label={isB ? "Bundle Price" : "New Price"} value={"฿" + (isB ? st.bundle_price : st.new_price)} color="#fff" />
                    <Stat label={isB ? "Saving" : "Discount"}       value={isB ? "฿" + st.saving : st.discount_pct + "%"}   color={BRAND.red} />
                    <Stat label="Est. Uplift"                        value={"฿" + (st.uplift_est || 0).toLocaleString()}       color={BRAND.green} />
                  </div>
                </div>
              )}

            </div>

            <div style={{ padding:"0 24px 24px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                <div style={{ fontSize:12, color:"#94A3B8", fontWeight:700, textTransform:"uppercase", letterSpacing:0.5 }}>Requested by</div>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:24, height:24, borderRadius:"50%", background:"rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12 }}>👤</div>
                  <div style={{ fontSize:14, color:"#F1F5F9", fontWeight:700 }}>{st && st.approver}</div>
                </div>
              </div>
              <button
                type="button" className={"opt-btn" + (ok ? " done" : "")}
                style={ ok ? {} : { background:col, color:"#020617", boxShadow:"0 6px 20px " + col + "50" }}
                disabled={ok}
                onClick={function() {
                  setLocalDone(function(p) { var n = Object.assign({}, p); n[s.sku] = true; return n })
                  if (onExecute) onExecute(s.sku, s)
                }}
              >
                {ok ? "✓ APPROVED" : "⚡ EXECUTE STRATEGY"}
              </button>
            </div>

          </div>
        )
      })}
    </div>
  )
}