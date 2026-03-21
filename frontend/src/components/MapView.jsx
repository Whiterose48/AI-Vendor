/**
 * 7-Eleven Thailand Store Locator — Pro Glassmorphism Edition
 *
 * ⚠️  บรรทัดแรก import แก้ชื่อไฟล์ให้ตรงกับ assets ของคุณ
 * เช่น  "../assets/7-eleven.png"  หรือ  "../assets/logo711.png"
 *
 * Dependencies: react-leaflet  leaflet  @deck.gl/react  @deck.gl/layers
 */

import { useState, useEffect, useCallback, useMemo, useRef, memo } from "react"
import { MapContainer, TileLayer, useMap, Marker } from "react-leaflet"
import L from "leaflet"
import { DeckGL } from "@deck.gl/react"
import { ColumnLayer, ScatterplotLayer } from "@deck.gl/layers"

// ─── 🔧 แก้ชื่อไฟล์ตรงนี้ให้ตรงกับไฟล์ Logo 7-11 ของคุณ ───────
import logo711 from "../assets/7-eleven_logo.png"
// ────────────────────────────────────────────────────────

// Leaflet tile sync
function TileSync({ lat, lng, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (map) map.setView([lat, lng], zoom, { animate: false, duration: 0 })
  }, [lat, lng, zoom, map])
  return null
}

// ── Constants (Neon Theme) ─────────────────────────────────
const INIT_VIEW = { longitude: 100.5, latitude: 13.75, zoom: 6, pitch: 55, bearing: 10 }

const BRAND = { green: "#00FF66", orange: "#FF6600", red: "#FF0033" }
const TRAFFIC_COLOR = { very_high: [255, 0, 51], high: [255, 102, 0], medium: [0, 255, 102], low: [100, 116, 139] }
const TRAFFIC_LABEL = { very_high: "Very High", high: "High", medium: "Medium", low: "Low" }
const TYPE_LABEL = { urban: "Urban", residential: "Residential", mixed: "Mixed", tourist: "Tourist", transit: "Transit", office: "Office" }

const ELEVATION_SCALE = 8;

// ── BranchMarkers — แยก component + React.memo ไม่ render ซ้ำโดยไม่จำเป็น ──
// จำกัดจำนวน marker ตาม zoom level เพื่อ performance
const BranchMarkers = memo(function BranchMarkers({ branches, zoom, selected, normalIcon, selectedIcon, onSelect }) {
  // จำกัดจำนวน marker ตาม zoom — ไม่หน่วงแม้มีหลายพันสาขา
  const limit = zoom >= 13 ? 2000 : zoom >= 11 ? 800 : zoom >= 10 ? 300 : zoom >= 9 ? 100 : 0
  if (limit === 0) return null

  const shown = branches.slice(0, limit)

  return shown.map(b => (
    <Marker
      key={b.id}
      position={[Number(b.lat), Number(b.lng)]}
      icon={selected?.id === b.id ? selectedIcon : normalIcon}
      zIndexOffset={selected?.id === b.id ? 999 : 0}
      eventHandlers={{ click: () => onSelect(b) }}
    />
  ))
})


export default function SevenLocator({ onBranchSelect }) {
  const [allBranches, setAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [province, setProvince] = useState(null)
  const [selected, setSelected] = useState(null)
  const [view, setView] = useState(INIT_VIEW)
  const [page, setPage] = useState(0)
  const listRef = useRef(null)
  const PAGE = 60

  useEffect(() => {
    ; (async () => {
      setLoading(true)
      try {
        const r = await fetch("http://localhost:8001/api/branches?limit=20000")
        if (!r.ok) throw new Error()
        const d = await r.json()
        setAll(d.data || [])
      } catch {
        try {
          const r = await fetch("/branches.json")
          const d = await r.json()
          setAll(Array.isArray(d) ? d : (d.data || []))
        } catch { setAll([]) }
      }
      setLoading(false)
    })()
  }, [])

  const provinces = useMemo(() => {
    const counts = {}
    allBranches.forEach(b => { counts[b.province] = (counts[b.province] || 0) + 1 })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }))
  }, [allBranches])

  const viewBranches = useMemo(() => province ? allBranches.filter(b => b.province === province) : allBranches, [allBranches, province])
  const paginated = useMemo(() => viewBranches.slice(page * PAGE, (page + 1) * PAGE), [viewBranches, page])
  const totalPages = Math.ceil(viewBranches.length / PAGE)

  useEffect(() => { setPage(0); setSelected(null); if (listRef.current) listRef.current.scrollTop = 0 }, [province])

  useEffect(() => {
    if (!province) {
      setView(v => ({ ...v, longitude: 100.5, latitude: 13.75, zoom: 6, pitch: 55, transitionDuration: 1500 }))
      return
    }
    const bs = allBranches.filter(b => b.province === province)
    if (!bs.length) return
    const lats = bs.map(b => Number(b.lat)), lngs = bs.map(b => Number(b.lng))
    setView(v => ({ ...v, longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2, latitude: (Math.min(...lats) + Math.max(...lats)) / 2, zoom: 10, pitch: 55, transitionDuration: 1500 }))
  }, [province, allBranches])

  useEffect(() => {
    if (!selected) return
    setView(v => ({ ...v, longitude: Number(selected.lng), latitude: Number(selected.lat), zoom: 16.5, pitch: 65, transitionDuration: 1000 }))
  }, [selected])

  const handleView = useCallback(({ viewState: v }) => { setView(v) }, [])

  // ── DECK.GL 3D LAYERS ────────────────────────────────────
  const pillarLayer = new ColumnLayer({
    id: "3d-pillars",
    data: viewBranches,
    diskResolution: 6,
    radius: 150,
    extruded: true,
    pickable: true,
    elevationScale: ELEVATION_SCALE,
    getPosition: d => [Number(d.lng), Number(d.lat)],
    getElevation: d => d.customers || 100,
    getFillColor: d => [...(TRAFFIC_COLOR[d.traffic] || TRAFFIC_COLOR.low), 180],
    getLineColor: [255, 255, 255, 50],
    onClick: ({ object }) => {
      if (!province) setProvince(object.province)
      setSelected(s => s?.id === object.id ? null : object)
    },
    updateTriggers: { getFillColor: selected?.id }
  });

  const baseGlowLayer = new ScatterplotLayer({
    id: "base-glow",
    data: viewBranches,
    getPosition: d => [Number(d.lng), Number(d.lat)],
    getRadius: 250,
    getFillColor: d => [...(TRAFFIC_COLOR[d.traffic] || TRAFFIC_COLOR.low), 50],
    radiusUnits: "meters",
    stroked: false, pickable: false,
  });

  // ── Leaflet divIcon — ทรงเหลี่ยม ไม่มี text ไม่หน่วง ──
  // cache 2 อัน (normal / selected) ไม่ rebuild ทุก render
  const normalIcon = useMemo(() => L.divIcon({
    className: "",
    html: `<div style="width:28px;height:28px;border-radius:6px;background:#007B40;border:1.5px solid rgba(255,255,255,0.55);box-shadow:0 2px 8px rgba(0,0,0,0.55);overflow:hidden;display:flex;align-items:center;justify-content:center;"><img src="${logo711}" style="width:22px;height:22px;object-fit:contain;" /></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  }), [])

  const selectedIcon = useMemo(() => L.divIcon({
    className: "",
    html: `<div style="width:40px;height:40px;border-radius:9px;background:#007B40;border:2px solid #00FF66;box-shadow:0 0 14px rgba(0,255,102,0.7),0 3px 10px rgba(0,0,0,0.6);overflow:hidden;display:flex;align-items:center;justify-content:center;"><img src="${logo711}" style="width:32px;height:32px;object-fit:contain;" /></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  }), [])

  // ── Render ───────────────────────────────────────────────
  return (
    <div className="glass-map-container" style={{ display: "flex", width: "100%", height: "100vh", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800;900&family=Noto+Sans+Thai:wght@400;500;700;800&display=swap');
        * { box-sizing: border-box; font-family: 'DM Sans', 'Noto Sans Thai', sans-serif; }
        button { border: none; outline: none; cursor: pointer; background: none; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }

        @keyframes pulse   { 0%,100%{opacity:1; transform:scale(1)} 50%{opacity:.5; transform:scale(1.1)} }
        @keyframes fadeUp  { from{opacity:0;transform:translate(-50%, 10px)} to{opacity:1;transform:translate(-50%, 0)} }
        @keyframes slideIn { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:none} }

        .glass-map-container { background: #020617; color: #F8FAFC; }
        .glass-panel { background: rgba(15, 23, 42, 0.45); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(255, 255, 255, 0.08); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3); }
        .text-gradient { background: linear-gradient(90deg, #00FF66 0%, #FF6600 50%, #FF0033 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        
        .list-btn { width: 100%; text-align: left; padding: 12px 18px; display: flex; justify-content: space-between; align-items: center; border-radius: 12px; margin-bottom: 4px; border: 1px solid transparent; border-left: 3px solid transparent; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); color: #CBD5E1; }
        .list-btn:hover { background: rgba(255,255,255,0.05); transform: translateX(4px); border-color: rgba(255,255,255,0.08); color: #fff; }
        .list-btn.active { background: linear-gradient(90deg, rgba(0, 255, 102, 0.15) 0%, transparent 100%); border-left: 3px solid #00FF66; border-color: rgba(0, 255, 102, 0.1); color: #00FF66; }
        .neon-glow-green { box-shadow: 0 0 15px rgba(0,255,102,0.4); }
      `}</style>

      {/* ── LEFT PANEL (Glass Sidebar) ──────────────────────────────────── */}
      <div className="glass-panel" style={{ width: 320, flexShrink: 0, display: "flex", flexDirection: "column", zIndex: 10, borderTop: "none", borderBottom: "none", borderLeft: "none" }}>
        {/* Header */}
        <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="neon-glow-green" style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(0,0,0,0.5)", border: `1px solid ${BRAND.green}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, overflow: "hidden" }}>
              <img src={logo711} alt="7-11" style={{ width: 28, height: 28, objectFit: "contain" }} onError={e => e.target.style.display = 'none'} />
            </div>
            <div>
              <div className="text-gradient" style={{ fontSize: 18, fontWeight: 900, letterSpacing: -0.5 }}>7-ELEVEN</div>
              <div style={{ fontSize: 10, color: "#94A3B8", letterSpacing: 2, textTransform: "uppercase", marginTop: 2 }}>3D Map Engine</div>
            </div>
          </div>
          <div style={{ marginTop: 20, background: "rgba(0,0,0,0.3)", borderRadius: 10, padding: "14px 16px", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ fontSize: 10, color: "#94A3B8", textTransform: "uppercase", letterSpacing: 1 }}>Total Active Nodes</div>
            {/* ✨ จุดที่แก้ไข: จัด Flex ให้ตัวเลขและคำว่า "สาขา" อยู่ตรงฐานเดียวกัน */}
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{allBranches.length.toLocaleString()}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: BRAND.green }}>สาขา</span>
            </div>
          </div>
        </div>

        {/* Province list */}
        {!province ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <div style={{ padding: "16px 20px 8px", flexShrink: 0 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#94A3B8", letterSpacing: 2, textTransform: "uppercase" }}>Regions / Provinces</span>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "0 10px" }}>
              {provinces.map((p, i) => (
                <button key={p.name} onClick={() => setProvince(p.name)} className="list-btn" style={{ animation: `slideIn .25s ease ${Math.min(i * 0.008, 0.24)}s both` }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</span>
                  <span style={{ fontSize: 13, color: BRAND.green, fontWeight: 700 }}>{p.count}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Branch list */
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", animation: "slideIn .2s ease" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
              <button onClick={() => { setProvince(null); setSelected(null) }} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", marginBottom: 10 }}>
                <span style={{ fontSize: 14, color: BRAND.green }}>←</span>
                <span style={{ fontSize: 12, color: "#94A3B8", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>Back to Map</span>
              </button>
              {/* ✨ จุดที่แก้ไข: ป้องกันหัวข้อจังหวัดล้นกรอบ */}
              <div style={{ fontSize: 24, fontWeight: 900, color: "#fff", lineHeight: 1.2 }}>{province}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: BRAND.green, animation: "pulse 2s infinite", boxShadow: `0 0 8px ${BRAND.green}` }} />
                <span style={{ fontSize: 12, color: "#94A3B8", fontWeight: 500 }}>{viewBranches.length.toLocaleString()} Nodes</span>
              </div>
            </div>

            <div ref={listRef} style={{ flex: 1, overflowY: "auto", padding: "10px" }}>
              {paginated.map(b => {
                const active = selected?.id === b.id
                const tfColor = `rgb(${TRAFFIC_COLOR[b.traffic]?.join(',') || "100,116,139"})`
                return (
                  <button key={b.id} onClick={() => { const next = selected?.id === b.id ? null : b; setSelected(next); if (next && onBranchSelect) onBranchSelect(next) }} className={`list-btn ${active ? "active" : ""}`}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, width: "100%" }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: `1px solid ${active ? tfColor : "rgba(255,255,255,0.1)"}`, boxShadow: active ? `0 0 10px ${tfColor}` : "none" }}>
                        <img src={logo711} alt="7" style={{ width: 22, height: 22, objectFit: "contain" }} onError={e => e.target.style.display = 'none'} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                        <div style={{ fontSize: 13, fontWeight: active ? 800 : 500, color: active ? "#fff" : "#E2E8F0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.name}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: tfColor, boxShadow: `0 0 6px ${tfColor}`, flexShrink: 0 }} />
                          <span style={{ fontSize: 10, color: "#94A3B8", whiteSpace: "nowrap" }}>{TRAFFIC_LABEL[b.traffic]}</span>
                          <span style={{ marginLeft: "auto", fontSize: 11, color: tfColor, fontWeight: 700, whiteSpace: "nowrap" }}>{b.customers?.toLocaleString()} / d</span>
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, padding: "12px", borderTop: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
                <button onClick={() => { setPage(p => Math.max(0, p - 1)); listRef.current?.scrollTo(0, 0) }} disabled={page === 0}
                  style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(255,255,255,0.05)", color: page === 0 ? "#475569" : "#fff", fontSize: 16 }}>‹</button>
                <span style={{ fontSize: 12, color: "#94A3B8", fontWeight: 700, minWidth: 60, textAlign: "center" }}>{page + 1} / {totalPages}</span>
                <button onClick={() => { setPage(p => Math.min(totalPages - 1, p + 1)); listRef.current?.scrollTo(0, 0) }} disabled={page === totalPages - 1}
                  style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(255,255,255,0.05)", color: page === totalPages - 1 ? "#475569" : "#fff", fontSize: 16 }}>›</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── MAP AREA ─────────────────────────────────────── */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <DeckGL
          viewState={view}
          onViewStateChange={handleView}
          controller={true}
          layers={[baseGlowLayer, pillarLayer]}
          style={{ position: "absolute", inset: 0 }}
          getCursor={({ isHovering }) => isHovering ? "pointer" : "grab"}
        >
          <MapContainer center={[view.latitude, view.longitude]} zoom={Math.round(view.zoom)} style={{ width: "100%", height: "100%", background: "#020617" }} zoomControl={false} attributionControl={false} dragging={false} scrollWheelZoom={false} doubleClickZoom={false} touchZoom={false} keyboard={false} zoomSnap={0} zoomDelta={0}>
            {/* Dark Mode Base Map */}
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png" subdomains={["a", "b", "c", "d"]} maxZoom={20} />
            <TileSync lat={view.latitude} lng={view.longitude} zoom={Math.round(view.zoom)} />
            <BranchMarkers
              branches={viewBranches}
              zoom={view.zoom}
              selected={selected}
              normalIcon={normalIcon}
              selectedIcon={selectedIcon}
              onSelect={(b) => {
                if (!province) setProvince(b.province)
                const next = selected?.id === b.id ? null : b
                setSelected(next)
                if (next && onBranchSelect) onBranchSelect(next)
              }}
            />
          </MapContainer>
        </DeckGL>

        {/* Vignette Filter */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(circle at center, transparent 0%, #020617 140%)", zIndex: 1 }} />

        {/* Legend */}
        <div className="glass-panel" style={{ position: "absolute", top: 20, right: 20, borderRadius: 14, padding: "14px 18px", zIndex: 10 }}>
          <div style={{ fontSize: 9, fontWeight: 800, color: "#94A3B8", letterSpacing: 1.5, marginBottom: 10, textTransform: "uppercase" }}>Density & Traffic</div>
          {Object.entries(TRAFFIC_COLOR).map(([k, c]) => (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: `rgb(${c.join(',')})`, boxShadow: `0 0 8px rgb(${c.join(',')})` }} />
              <span style={{ fontSize: 12, color: "#CBD5E1", fontWeight: 500 }}>{TRAFFIC_LABEL[k]}</span>
            </div>
          ))}
        </div>

        {/* Selected branch card (Popup) */}
        {selected && (
          <div className="glass-panel" style={{ position: "absolute", bottom: 30, left: "50%", transform: "translateX(-50%)", borderRadius: 20, padding: "24px", zIndex: 20, width: 440, animation: "fadeUp .3s cubic-bezier(0.2, 0.8, 0.2, 1) forwards" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ display: "flex", gap: 16, alignItems: "center", maxWidth: "85%" }}>
                <div className="neon-glow-green" style={{ width: 50, height: 50, borderRadius: 14, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: `1px solid ${BRAND.green}` }}>
                  <img src={logo711} alt="7-11" style={{ width: 30, height: 30, objectFit: "contain" }} onError={e => e.target.style.display = 'none'} />
                </div>
                <div style={{ minWidth: 0 }}>
                  {/* ✨ จุดที่แก้ไข: ป้องกันชื่อสาขาที่ยาวเกินไปดันจน UI พัง */}
                  <div style={{ fontSize: 16, fontWeight: 900, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{selected.name}</div>
                  <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 4, letterSpacing: 0.5 }}>{selected.province} · ID: {selected.id}</div>
                </div>
              </div>
              <button onClick={() => setSelected(null)} style={{ width: 32, height: 32, borderRadius: 10, background: "rgba(255,255,255,0.05)", color: "#94A3B8", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", transition: "all .2s" }} onMouseEnter={e => e.currentTarget.style.color = "#fff"} onMouseLeave={e => e.currentTarget.style.color = "#94A3B8"}>✕</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[
                { l: "Zone Type", v: TYPE_LABEL[selected.type] || selected.type, c: "#E2E8F0" },
                { l: "Traffic", v: TRAFFIC_LABEL[selected.traffic] || selected.traffic, c: `rgb(${TRAFFIC_COLOR[selected.traffic]?.join(',') || "100,116,139"})` },
                { l: "Customers", v: (selected.customers || 0).toLocaleString() + "/d", c: BRAND.green },
              ].map(s => (
                <div key={s.l} style={{ background: "rgba(0,0,0,0.3)", borderRadius: 12, padding: "12px 10px", textAlign: "center", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <div style={{ fontSize: 9, color: "#94A3B8", fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>{s.l}</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: s.c, textShadow: s.c !== "#E2E8F0" ? `0 0 10px ${s.c}66` : "none", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.v}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "rgba(0,0,0,0.3)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)" }}>
              <span style={{ fontSize: 14, color: BRAND.green }}>⌖</span>
              <span style={{ fontSize: 12, fontFamily: "monospace", color: "#94A3B8" }}>LAT: {Number(selected.lat).toFixed(4)} | LNG: {Number(selected.lng).toFixed(4)}</span>
              <a href={`https://maps.google.com/?q=${selected.lat},${selected.lng}`} target="_blank" rel="noreferrer" style={{ marginLeft: "auto", fontSize: 12, color: BRAND.green, fontWeight: 800, textDecoration: "none", letterSpacing: 0.5 }}>NAVIGATE ↗</a>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="glass-panel" style={{ position: "absolute", inset: 0, borderRadius: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 40, gap: 24 }}>
            <div className="neon-glow-green" style={{ width: 80, height: 80, borderRadius: 20, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${BRAND.green}`, animation: "pulse 1.5s infinite" }}>
              <img src={logo711} alt="7-11" style={{ width: 44, height: 44, objectFit: "contain" }} onError={e => e.target.style.display = 'none'} />
            </div>
            <div className="text-gradient" style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2 }}>INITIALIZING 3D ENGINE...</div>
          </div>
        )}
      </div>
    </div>
  )
}