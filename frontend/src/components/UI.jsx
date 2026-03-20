import { useState } from "react"
import { T, RISK } from "../theme"

export function Badge({ level }) {
  const r = RISK[level] || RISK.low
  return (
    <span style={{ fontSize:10, fontWeight:700, padding:"3px 8px", borderRadius:12, background:r.soft, color:r.c, display:"inline-flex", alignItems:"center", gap:5, boxShadow:`0 1px 3px ${r.c}20`, border:`1px solid ${r.c}30` }}>
      <span style={{ width:5, height:5, borderRadius:"50%", background:r.c, boxShadow:`0 0 4px ${r.c}` }}/>
      {level.toUpperCase()}
    </span>
  )
}

export function Chip({ children, color=T.accent, soft }) {
  return <span style={{ fontSize:10, fontWeight:600, padding:"3px 10px", borderRadius:12, background:soft||T.accentSoft, color, whiteSpace:"nowrap", border:`1px solid ${color}30` }}>{children}</span>
}

export function RiskBar({ value, level, max=100 }) {
  const r = RISK[level] || RISK.low
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <div style={{ flex:1, height:5, background:T.bg3, borderRadius:4, overflow:"hidden", boxShadow:"inset 0 1px 2px rgba(0,0,0,0.05)" }}>
        <div style={{ width:`${(value/max)*100}%`, height:"100%", background:r.c, borderRadius:4, transition:"width .6s cubic-bezier(0.2, 0.8, 0.2, 1)", boxShadow:`0 0 8px ${r.c}99` }}/>
      </div>
      <span style={{ fontSize:12, fontWeight:700, color:r.c, minWidth:26, textAlign:"right" }}>{value}</span>
    </div>
  )
}

export function Btn({ label, onClick, color=T.accentHi, disabled, sm, variant="filled" }) {
  const [hov, setH] = useState(false)
  const base = { fontSize:sm?12:13, fontWeight:600, padding:sm?"6px 14px":"8px 22px", borderRadius:10, cursor:disabled?"not-allowed":"pointer", border:"none", transition:"all .2s ease", letterSpacing:.3 }
  const fill = { background:disabled?T.bg3: hov?color:T.gradient, color:disabled?T.txt3:"#fff", boxShadow:disabled?"none":hov?`0 4px 14px ${color}66`:T.shadowSm, transform:hov&&!disabled?"translateY(-1px)":"none" }
  const ghost = { background:hov?`${color}11`:"transparent", color:disabled?T.txt3:color, border:`1px solid ${disabled?T.border:color}55` }
  return <button onClick={onClick} disabled={disabled} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)} style={{...base,...(variant==="ghost"?ghost:fill)}}>{label}</button>
}

export function Divider({ style={} }) {
  return <div style={{ height:1, background:T.border, ...style }}/>
}

export function Spinner() {
  return <div style={{ width:24, height:24, borderRadius:"50%", border:`3px solid ${T.bg3}`, borderTopColor:T.accentHi, animation:"spin .8s cubic-bezier(0.5, 0, 0.5, 1) infinite" }}/>
}

export function StatBox({ label, value, color=T.accentHi }) {
  return (
    <div>
      <div style={{ fontSize:10, fontWeight:700, color:T.txt3, marginBottom:4, letterSpacing:1, textTransform:"uppercase" }}>{label}</div>
      <div style={{ fontSize:22, fontWeight:800, color, lineHeight:1 }}>{value}</div>
    </div>
  )
}

export function Card({ children, style={} }) {
  return <div style={{ background:T.card, border:`1px solid ${T.borderHi}`, borderRadius:18, overflow:"hidden", boxShadow:T.shadowMd, backdropFilter:"blur(20px)", ...style }}>{children}</div>
}

export function CardHeader({ title, right }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 22px", borderBottom:`1px solid ${T.border}`, background:T.bg2 }}>
      <span style={{ fontSize:14, fontWeight:700, color:T.txt }}>{title}</span>
      {right && <span style={{ fontSize:11, fontWeight:600, color:T.txt3 }}>{right}</span>}
    </div>
  )
}

export function Empty({ msg }) {
  return <div style={{ padding:64, textAlign:"center", fontSize:14, fontWeight:500, color:T.txt3, background:T.bg2, borderRadius:16, border:`1px dashed ${T.borderHi}` }}>{msg}</div>
}

export function Loading() {
  return <div style={{ display:"flex", justifyContent:"center", padding:64 }}><Spinner/></div>
}
