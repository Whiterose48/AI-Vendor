import { useState } from "react"

// ── 7-Eleven Brand Colors (Neon Edition) ──
const BRAND = {
  green: "#00FF66",
  orange: "#FF6600",
  red: "#FF0033",
  cyan: "#06B6D4",
  purple: "#A855F7",
  slate: "#94A3B8"
}

// ── ✨ Micro Components (Premium Glassmorphism) ──
function Stat({ label, value, color, highlight }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase" }}>{label}</div>
      <div style={{
        fontSize: 18,
        fontWeight: 900,
        color: color || "#F8FAFC",
        textShadow: highlight ? `0 0 16px ${color}80` : "none",
        fontFamily: "monospace" // ให้ตัวเลขดูเป็น Tech มากขึ้น
      }}>
        {value}
      </div>
    </div>
  )
}

function GlassBadge({ level }) {
  const colors = { critical: BRAND.red, high: BRAND.orange, medium: BRAND.green, low: BRAND.cyan }
  const c = colors[level?.toLowerCase()] || BRAND.slate
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, background: `linear-gradient(90deg, ${c}15 0%, transparent 100%)`, padding: "6px 14px", borderRadius: 8, borderLeft: `3px solid ${c}` }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: c, boxShadow: `0 0 8px ${c}`, animation: "pulse 2s infinite" }} />
      <span style={{ fontSize: 11, fontWeight: 800, color: c, textTransform: "uppercase", letterSpacing: 1 }}>{level} RISK</span>
    </div>
  )
}

export default function Optimizer({ recs }) {
  const [done, setDone] = useState({})

  // ── EMPTY STATE ──
  if (!recs?.length) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 20px", background: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(20px)", borderRadius: 24, border: "1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ fontSize: 48, filter: "grayscale(1) opacity(0.4)", marginBottom: 20 }}>✨</div>
      <div style={{ fontSize: 18, fontWeight: 800, color: "#F8FAFC", letterSpacing: 0.5 }}>System Optimized</div>
      <div style={{ fontSize: 14, color: "#94A3B8", marginTop: 6 }}>ไม่มีรายการสินค้าที่ต้องจัดการกลยุทธ์ในขณะนี้</div>
    </div>
  )

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 24 }}>
      <style>{`
        /* Card Hover Effects */
        .opt-card {
          background: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-top: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 20px;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
        }
        .opt-card:hover:not(.approved) {
          transform: translateY(-8px);
          border-color: var(--theme-color-soft);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4), 0 0 25px var(--theme-color-glow);
        }
        .opt-card.approved {
          opacity: 0.6;
          filter: grayscale(0.7);
          transform: scale(0.98);
        }

        /* Strategy Box */
        .opt-strat-box {
          border-radius: 14px;
          padding: 20px;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.05);
          position: relative;
          margin-top: auto;
        }

        /* Gradient Tag */
        .strat-tag {
          position: absolute;
          top: -12px; left: 20px;
          background: linear-gradient(135deg, var(--theme-color) 0%, rgba(0,0,0,0.8) 100%);
          padding: 4px 12px;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 800;
          color: #fff;
          letter-spacing: 1px;
          text-transform: uppercase;
          box-shadow: 0 4px 10px var(--theme-color-glow);
        }

        /* Buttons */
        .opt-btn {
          width: 100%;
          padding: 14px 20px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
        }
        .opt-btn.active {
          background: var(--theme-color);
          color: #020617;
          box-shadow: 0 6px 20px var(--theme-color-glow);
        }
        .opt-btn.active:hover {
          transform: translateY(-2px);
          filter: brightness(1.15);
          box-shadow: 0 8px 25px var(--theme-color-glow);
        }
        .opt-btn.done {
          background: rgba(255, 255, 255, 0.05);
          color: #94A3B8;
          border: 1px solid rgba(255, 255, 255, 0.1);
          cursor: not-allowed;
        }
      `}</style>

      {recs.map(s => {
        const st = s.strategy
        const isB = st.type === "bundle"
        const ok = done[s.sku]
        // ธีมสีแยกตามกลยุทธ์: Bundle = สีฟ้าCyan, Markdown = สีส้มOrange
        const col = isB ? BRAND.cyan : BRAND.orange

        return (
          <div
            key={s.sku}
            className={`opt-card ${ok ? "approved" : ""}`}
            style={{
              "--theme-color": col,
              "--theme-color-soft": `${col}50`,
              "--theme-color-glow": `${col}30`,
            }}
          >
            {/* ── Card Header ── */}
            <div style={{ padding: "20px 24px", background: "rgba(255,255,255,0.01)", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <GlassBadge level={s.risk_level} />
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 900, color: BRAND.red, textShadow: `0 0 15px ${BRAND.red}80` }}>{s.hours_to_expiry}h LEFT</span>
                <span style={{ color: "rgba(255,255,255,0.1)" }}>|</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#CBD5E1" }}>{s.stock} PCS</span>
              </div>
            </div>

            {/* ── Card Body ── */}
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>

              {/* Product Info */}
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, color: "#F8FAFC", marginBottom: 8, lineHeight: 1.3 }}>
                  {s.product_name}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#94A3B8", fontWeight: 500 }}>
                  <span style={{ color: "#CBD5E1" }}>{s.vendor}</span>
                  <span style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,0.2)" }} />
                  <span>฿{s.unit_price}</span>
                  <span style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,0.2)" }} />
                  <span style={{ color: s.contract_type === "own" ? BRAND.green : BRAND.purple, fontWeight: 800 }}>
                    {s.contract_type === "own" ? "OWN" : "CONSIGN"}
                  </span>
                </div>
              </div>

              {/* Strategy Action Box */}
              <div className="opt-strat-box">
                <div className="strat-tag">
                  {isB ? "📦 BUNDLE PROMOTION" : "🏷️ MARKDOWN CLEARANCE"}
                </div>

                {isB && (
                  <div style={{ fontSize: 13, color: "#CBD5E1", marginBottom: 20, paddingTop: 10, display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ color: "#64748B", fontWeight: 600 }}>Pair with:</span>
                    <span style={{ fontWeight: 800, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", background: "rgba(255,255,255,0.05)", padding: "4px 10px", borderRadius: 6 }}>
                      {st.bundle_with}
                    </span>
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, paddingTop: !isB ? 10 : 0 }}>
                  <Stat label={isB ? "Bundle Price" : "New Price"} value={`฿${isB ? st.bundle_price : st.new_price}`} color="#fff" />
                  <Stat label={isB ? "Saving" : "Discount"} value={isB ? `฿${st.saving}` : `${st.discount_pct}%`} color={BRAND.red} highlight />
                  <Stat label="Est. Uplift" value={`฿${st.uplift_est?.toLocaleString()}`} color={BRAND.green} highlight />
                </div>
              </div>

            </div>

            {/* ── Card Footer ── */}
            <div style={{ padding: "0 24px 24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, padding: "0 4px" }}>
                <div style={{ fontSize: 11, color: "#64748B", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>Requested by</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10 }}>👤</div>
                  <div style={{ fontSize: 13, color: "#E2E8F0", fontWeight: 700 }}>{st.approver}</div>
                </div>
              </div>

              <button
                className={`opt-btn ${ok ? "done" : "active"}`}
                disabled={ok}
                onClick={() => setDone(p => ({ ...p, [s.sku]: true }))}
              >
                {ok ? (
                  <><span>✓</span> APPROVED</>
                ) : (
                  <><span>⚡</span> EXECUTE STRATEGY</>
                )}
              </button>
            </div>

          </div>
        )
      })}
    </div>
  )
}