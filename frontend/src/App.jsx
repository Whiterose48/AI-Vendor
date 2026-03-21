import { useState, useEffect, useCallback } from "react"
import { api } from "./api"
import { Btn, Spinner } from "./components/UI"
import MapView from "./components/MapView"
import Dashboard from "./components/Dashboard"
import Optimizer from "./components/Optimizer"
import VendorSim from "./components/VendorSim"
import Summary from "./components/Summary" // ✨ 1. Import หน้า Summary เข้ามา

// ✨ 2. เพิ่มแท็บ Summary Report เข้าไปในเมนู
const TABS = [
  { id: "map", icon: "◈", label: "Branch Map", color: "#00FF66" },     // เขียว
  { id: "dashboard", icon: "▤", label: "Dashboard", color: "#06B6D4" }, // ฟ้า
  { id: "bundles", icon: "⊕", label: "Optimizer", color: "#A855F7" },   // ม่วง
  { id: "vendor", icon: "◎", label: "Vendor Sim", color: "#F97316" },   // ส้ม
  { id: "summary", icon: "▥", label: "Summary Report", color: "#FF0033" } // แดง (หน้าใหม่)
]

// ── 7-Eleven Brand Colors (Neon Edition) ──
const BRAND = {
  green: "#00FF66",
  orange: "#FF6600",
  red: "#FF0033",
}

// ── ✨ Glassmorphism Stat Card Component ──
const GlassStatCard = ({ label, value, color }) => {
  return (
    <div
      className="glass-stat-card"
      style={{
        "--theme-color": color,
        "--theme-glow": `${color}33`,
        "--theme-bg": `${color}10`
      }}
    >
      <div className="stat-bg-gradient" />
      <div style={{ display: "flex", alignItems: "center", marginBottom: 4, zIndex: 2, position: "relative" }}>
        <span className="stat-dot" />
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value">{value}</div>
    </div>
  )
}

export default function App() {
  const [branch, setBranch] = useState(null)
  const [tab, setTab] = useState("map")
  const [inv, setInv] = useState(null)
  const [summary, setSummary] = useState(null)
  const [recs, setRecs] = useState(null)
  const [loading, setLoading] = useState(false)
  const [online, setOnline] = useState(null)
  const [sideOpen, setSideOpen] = useState(true)

  useEffect(() => {
    api.branches()
      .then(d => { setBranch(d.data[0]); setOnline(true) })
      .catch(() => setOnline(false))
  }, [])

  const loadBranch = useCallback(async (b) => {
    if (!b) return
    setLoading(true); setInv(null); setRecs(null)
    try {
      const [a, o] = await Promise.all([api.inventory(b.id), api.optimize(b.id)])
      setInv(a.inventory); setSummary(a.summary); setRecs(o.recommendations)
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [])

  useEffect(() => { if (branch) loadBranch(branch) }, [branch, loadBranch])

  useEffect(() => {
    const t = setInterval(() => { if (branch && tab === "dashboard") loadBranch(branch) }, 30000)
    return () => clearInterval(t)
  }, [branch, tab, loadBranch])

  const handleMapSelect = useCallback((b) => {
    setBranch(b)
    // auto switch ไป dashboard เฉพาะตอนอยู่หน้า map
    setTab(prev => prev === "map" ? "dashboard" : prev)
  }, [])

  // ── กำหนดเฉดสีแยกให้แต่ละกล่อง (แบ่งสีชัดเจน) ──
  const stats = summary ? [
    { l: "Critical", v: summary.critical, c: "#F43F5E" },
    { l: "High Risk", v: summary.high, c: "#F97316" },
    { l: "At-Risk ฿", v: summary.at_risk_value?.toLocaleString(), c: "#A855F7" },
    { l: "Actionable", v: summary.actionable, c: "#06B6D4" },
  ] : []

  // ── OFFLINE STATE ──
  if (online === false) return (
    <div className="glass-bg flex-center" style={{ minHeight: "100vh", flexDirection: "column", gap: 24 }}>
      <style>{globalStyles}</style>
      <div className="bg-glow" style={{ top: "40%", left: "50%", background: `radial-gradient(circle, ${BRAND.red}25 0%, transparent 60%)` }} />
      <div className="glass-panel" style={{ padding: "50px 70px", textAlign: "center", borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 10 }}>
        <div style={{ fontSize: 48, marginBottom: 10, filter: "drop-shadow(0 0 10px rgba(255,255,255,0.3))" }}>📡</div>
        <div className="text-gradient" style={{ fontSize: 28, fontWeight: 800, marginBottom: 16 }}>Backend Offline</div>
        <div style={{ fontSize: 15, color: "#94A3B8", lineHeight: 1.8, maxWidth: 420 }}>
          The clearance engine cannot connect to the server.<br />Please run the backend first:
          <code className="glass-code">
            cd backend && uvicorn api.main:app --port 8000
          </code>
        </div>
      </div>
    </div>
  )

  // ── LOADING STATE ──
  if (online === null) return (
    <div className="glass-bg flex-center" style={{ minHeight: "100vh" }}>
      <style>{globalStyles}</style>
      <div className="bg-glow" />
      <Spinner />
    </div>
  )

  // ── MAIN APP UI ──
  return (
    <>
      <style>{globalStyles}</style>

      <div className="glass-bg" style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        {/* Background Ambient Glows */}
        <div className="bg-glow" style={{ top: "-10%", left: "-10%", background: `radial-gradient(circle, ${BRAND.green}15 0%, transparent 60%)` }} />
        <div className="bg-glow" style={{ bottom: "-10%", right: "-10%", background: `radial-gradient(circle, ${BRAND.orange}15 0%, transparent 60%)` }} />
        <div className="bg-glow" style={{ top: "50%", right: "-20%", background: `radial-gradient(circle, ${BRAND.red}10 0%, transparent 60%)` }} />

        {/* ── SIDEBAR ──────────────────────────────────── */}
        <aside className="glass-sidebar" style={{ width: sideOpen ? 260 : 76 }}>
          {/* Logo */}
          <div style={{ padding: "24px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, height: 85 }}>
            {sideOpen && (
              <div style={{ animation: "fadeIn 0.3s ease" }}>
                <div className="text-gradient" style={{ fontSize: 22, fontWeight: 900, letterSpacing: -0.5 }}>7-SCOPS</div>
                <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 2, letterSpacing: 2.5, fontWeight: 700 }}>CLEARANCE ENGINE</div>
              </div>
            )}
            <button className="icon-btn" onClick={() => setSideOpen(p => !p)} title="Toggle Menu">
              <span style={{ transform: sideOpen ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 0.3s" }}>☰</span>
            </button>
          </div>

          {/* Nav */}
          <div style={{ padding: "16px 12px", flexShrink: 0, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
            {TABS.map(t => {
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`nav-item ${active ? "active" : ""}`}
                  style={{
                    "--tab-color": t.color,
                    "--tab-bg": `${t.color}20`,
                    "--tab-glow": `${t.color}66`
                  }}
                >
                  <span className="nav-icon">{t.icon}</span>
                  {sideOpen && <span className="nav-label">{t.label}</span>}
                </button>
              )
            })}
          </div>

          {/* Bottom User Area */}
          <div style={{ padding: "20px", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: `linear-gradient(135deg, ${BRAND.green}, ${BRAND.orange})`, padding: 2, flexShrink: 0 }}>
              <div style={{ width: "100%", height: "100%", background: "#020617", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>👤</div>
            </div>
            {sideOpen && (
              <div style={{ overflow: "hidden", whiteSpace: "nowrap", animation: "fadeIn 0.3s ease" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#F8FAFC" }}>Admin Operator</div>
                <div style={{ fontSize: 11, color: "#64748B" }}>System Active</div>
              </div>
            )}
          </div>
        </aside>

        {/* ── MAIN ─────────────────────────────────────── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", zIndex: 10 }}>

          {/* Top bar */}
          <header className="glass-header">
            <div>
              <div className="header-title">
                {tab === "map" ? "7-Eleven Thailand Network" : branch ? branch.name : "— กรุณาเลือกสาขาบนแผนที่ —"}
              </div>
              <div className="header-subtitle" style={{ display:"flex", alignItems:"center", gap:12 }}>
                {tab !== "map" && branch && (
                  <>
                    <span>{branch.province} · Node ID: {branch.id}</span>
                    <span style={{ padding:"2px 10px", borderRadius:6, background:"rgba(0,255,102,0.1)", color:"#00FF66", fontSize:11, fontWeight:800, border:"1px solid rgba(0,255,102,0.25)" }}>
                      LIVE SYNC
                    </span>
                  </>
                )}
                {tab !== "map" && !branch && (
                  <span style={{ color:"#FF6600", fontSize:12 }}>⚠ ยังไม่ได้เลือกสาขา — ไปที่ Branch Map แล้วคลิกสาขา</span>
                )}
              </div>
            </div>

            {/* กล่อง Stat Cards และปุ่มอยู่ด้านขวา */}
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>

              <div style={{ display: "flex", gap: 12 }}>
                {tab !== "map" && stats.map(s => (
                  <GlassStatCard key={s.l} label={s.l} value={s.v ?? "—"} color={s.c} />
                ))}
              </div>

              {tab !== "map" && (
                <Btn sm label={loading ? "Syncing..." : "Refresh Data"} disabled={loading} onClick={() => loadBranch(branch)} color={BRAND.green} />
              )}
              <div className="live-badge">
                <div style={{ position: "relative", width: 8, height: 8 }}>
                  <span style={{ position: "absolute", inset: -2, borderRadius: "50%", background: BRAND.green, animation: "pulseGlow 1.5s ease-out infinite" }} />
                  <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: BRAND.green, boxShadow: `0 0 8px ${BRAND.green}` }} />
                </div>
                <span>LIVE</span>
              </div>
            </div>
          </header>

          {/* Content */}
          <main style={{ flex: 1, overflow: "auto", padding: tab === "map" ? 0 : "32px 32px 64px", position: "relative" }}>
            {tab === "map" && <div style={{ height: "100%" }}><MapView onSelectBranch={handleMapSelect} onBranchSelect={handleMapSelect} selectedBranch={branch} selectedProvince="All Provinces" /></div>}

            {/* ✨ 3. นำ Component Summary มาวางในเงื่อนไข Rendering */}
            {tab === "summary" && (
              !branch
                ? <NoBranchMsg setTab={setTab} />
                : loading ? <LoadingTab /> : <Summary inv={inv} summary={summary} />
            )}

            {tab === "dashboard" && (
              !branch
                ? <NoBranchMsg setTab={setTab} />
                : loading ? <LoadingTab /> : <Dashboard inv={inv} summary={summary} />
            )}
            {tab === "bundles" && (
              !branch
                ? <NoBranchMsg setTab={setTab} />
                : loading ? <LoadingTab /> : <Optimizer recs={recs} />
            )}
            {tab === "vendor" && (
              !branch
                ? <NoBranchMsg setTab={setTab} />
                : <VendorSim branchId={branch.id} />
            )}
          </main>
        </div>
      </div>
    </>
  )
}

// ── Helper Components ────────────────────────────────────
function NoBranchMsg({ setTab }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"60vh", gap:20 }}>
      <div style={{ fontSize:52, opacity:.25 }}>◈</div>
      <div style={{ fontSize:20, fontWeight:800, color:"#F8FAFC" }}>ยังไม่ได้เลือกสาขา</div>
      <div style={{ fontSize:14, color:"#64748B", textAlign:"center", lineHeight:1.6 }}>
        กลับไปที่ <strong style={{ color:"#00FF66" }}>Branch Map</strong> แล้วคลิกที่สาขาที่ต้องการ<br/>
        ข้อมูล Dashboard, Optimizer, Vendor Sim จะอัปเดตทันที
      </div>
      <button
        onClick={() => setTab("map")}
        style={{ marginTop:8, padding:"11px 32px", borderRadius:14, background:"#007B40", color:"#fff", fontSize:14, fontWeight:800, boxShadow:"0 4px 20px rgba(0,123,64,0.45)", letterSpacing:.5, border:"none", cursor:"pointer" }}
      >
        ไปที่แผนที่ →
      </button>
    </div>
  )
}

function LoadingTab() {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"50vh", gap:16 }}>
      <div style={{ width:32, height:32, borderRadius:"50%", border:"3px solid rgba(255,255,255,0.08)", borderTopColor:"#00FF66", animation:"spin .7s linear infinite" }} />
      <div style={{ fontSize:13, color:"#64748B" }}>กำลังโหลดข้อมูลสาขา...</div>
      <style>{"@keyframes spin { to { transform:rotate(360deg) } }"}</style>
    </div>
  )
}

// ── GLOBAL CSS FOR GLASSMORPHISM ──
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800;900&family=Noto+Sans+Thai:wght@400;500;700;800&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #020617; font-family: 'DM Sans', 'Noto Sans Thai', sans-serif; color: #F8FAFC; overflow: hidden; }
  button { font-family: inherit; border: none; outline: none; cursor: pointer; }
  
  /* Scrollbars */
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.2); }

  /* Animations */
  @keyframes pulseGlow { 0% { transform: scale(1); opacity: 0.8; } 100% { transform: scale(2.5); opacity: 0; } }
  @keyframes fadeIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }

  /* Base Glass */
  .glass-bg { background: #020617; position: relative; }
  .bg-glow { position: absolute; width: 60vw; height: 60vw; filter: blur(90px); zIndex: 0; pointer-events: none; border-radius: 50%; opacity: 0.7; transform: translate(-50%, -50%); }
  .flex-center { display: flex; align-items: center; justify-content: center; }

  /* Typography */
  .text-gradient { 
    background: linear-gradient(90deg, #00FF66 0%, #FF6600 50%, #FF0033 100%); 
    -webkit-background-clip: text; 
    -webkit-text-fill-color: transparent; 
  }
  
  /* Panels */
  .glass-panel { background: rgba(15, 23, 42, 0.5); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px); border: 1px solid rgba(255, 255, 255, 0.08); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3); }
  .glass-code { background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(0, 255, 102, 0.2); padding: 12px 20px; border-radius: 12px; display: block; margin-top: 16px; font-size: 13px; color: #00FF66; font-family: monospace; box-shadow: inset 0 2px 10px rgba(0,0,0,0.2); }

  /* Sidebar */
  .glass-sidebar { background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border-right: 1px solid rgba(255, 255, 255, 0.06); display: flex; flex-direction: column; transition: width 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); overflow: hidden; z-index: 20; box-shadow: 4px 0 24px rgba(0,0,0,0.2); }
  
  .icon-btn { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; color: #94A3B8; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
  .icon-btn:hover { background: rgba(255,255,255,0.1); color: #fff; border-color: rgba(255,255,255,0.15); box-shadow: 0 0 12px rgba(255,255,255,0.05); }

  /* Nav Items CSS ปรับให้ดึงสีจากตัวแปรมาระบาย */
  .nav-item { 
    width: 100%; display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 14px; background: transparent; color: #94A3B8; font-size: 14px; font-weight: 500; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); white-space: nowrap; position: relative; overflow: hidden; margin-bottom: 2px; border: 1px solid transparent; border-left: 3px solid transparent; 
  }
  
  .nav-item:hover { 
    background: rgba(255,255,255,0.04); color: #F8FAFC; transform: translateX(4px); border-color: rgba(255, 255, 255, 0.05); 
  }
  .nav-item:hover .nav-icon {
    color: var(--tab-color); filter: drop-shadow(0 0 4px var(--tab-glow));
  }
  
  .nav-item.active { 
    background: linear-gradient(90deg, var(--tab-bg) 0%, transparent 100%); 
    color: var(--tab-color); 
    font-weight: 800; 
    border: 1px solid rgba(255, 255, 255, 0.03); 
    border-left: 3px solid var(--tab-color); 
    box-shadow: inset 0 0 20px var(--tab-bg); 
  }
  
  .nav-icon { 
    font-size: 20px; line-height: 1; flex-shrink: 0; transition: all 0.3s ease; filter: drop-shadow(0 0 4px rgba(255,255,255,0.1)); 
  }
  .nav-item.active .nav-icon { 
    filter: drop-shadow(0 0 10px var(--tab-color)); transform: scale(1.1); 
  }
  .nav-label { animation: fadeIn 0.3s ease; }

  /* Header */
  .glass-header { padding: 20px 32px; background: rgba(15, 23, 42, 0.5); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px); border-bottom: 1px solid rgba(255, 255, 255, 0.06); display: flex; justify-content: space-between; align-items: center; min-height: 80px; flex-shrink: 0; z-index: 10; box-shadow: 0 4px 30px rgba(0, 0, 0, 0.2); }
  .header-title { font-size: 24px; font-weight: 800; color: #F8FAFC; letter-spacing: -0.5px; text-shadow: 0 2px 10px rgba(0,0,0,0.5); }
  .header-subtitle { font-size: 13px; color: #94A3B8; margin-top: 4px; font-weight: 500; letter-spacing: 0.5px; }

  /* Glass Stat Card Styles */
  .glass-stat-card {
    position: relative;
    background: rgba(15, 23, 42, 0.6);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-bottom: 2px solid var(--theme-color);
    border-radius: 14px;
    padding: 12px 16px;
    min-width: 130px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    cursor: default;
  }
  .stat-bg-gradient {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: radial-gradient(circle at top right, var(--theme-bg), transparent 70%);
    z-index: 1;
    pointer-events: none;
  }
  .glass-stat-card:hover {
    transform: translateY(-4px);
    border-color: rgba(255, 255, 255, 0.15);
    box-shadow: 0 8px 24px var(--theme-glow);
  }
  .stat-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--theme-color);
    box-shadow: 0 0 8px var(--theme-color);
    margin-right: 8px;
  }
  .stat-label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #94A3B8;
  }
  .stat-value {
    font-size: 22px;
    font-weight: 800;
    color: #F8FAFC;
    z-index: 2;
    position: relative;
    text-shadow: 0 2px 10px rgba(0,0,0,0.5);
  }

  /* Live Badge */
  .live-badge { display: flex; align-items: center; gap: 10px; padding: 8px 16px; border-radius: 30px; background: rgba(0, 255, 102, 0.05); border: 1px solid rgba(0, 255, 102, 0.2); box-shadow: 0 4px 12px rgba(0,0,0,0.2), inset 0 0 10px rgba(0, 255, 102, 0.05); }
  .live-badge span:last-child { font-size: 11px; color: #00FF66; font-weight: 800; letter-spacing: 1px; }
`