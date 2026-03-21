import { useMemo } from "react"

const BRAND = {
  green: "#00FF66", orange: "#FF6600", red: "#FF0033",
  cyan: "#06B6D4", purple: "#A855F7", slate: "#94A3B8"
}

const SummaryCard = ({ title, value, subtitle, color, icon, prefix }) => (
  <div style={{ background:"rgba(15,23,42,0.45)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid rgba(255,255,255,0.06)", borderTop:"2px solid " + color, borderRadius:20, padding:"24px", display:"flex", flexDirection:"column", position:"relative", overflow:"hidden", boxShadow:"0 8px 32px rgba(0,0,0,0.2)", transition:"transform 0.3s ease, box-shadow 0.3s ease", cursor:"default" }}
    onMouseEnter={e => { e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow="0 12px 40px rgba(0,0,0,0.3),0 0 20px " + color + "33" }}
    onMouseLeave={e => { e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="0 8px 32px rgba(0,0,0,0.2)" }}>
    <div style={{ position:"absolute", top:-15, right:-15, fontSize:80, opacity:0.05 }}>{icon}</div>
    <div style={{ fontSize:12, fontWeight:800, color:"#94A3B8", letterSpacing:1, textTransform:"uppercase", marginBottom:12 }}>{title}</div>
    <div style={{ display:"flex", alignItems:"baseline", gap:4, marginBottom:8 }}>
      {prefix && <span style={{ fontSize:24, fontWeight:900, color }}>{prefix}</span>}
      <div style={{ fontSize:34, fontWeight:900, color:"#F8FAFC", textShadow:"0 0 20px " + color + "66", lineHeight:1 }}>{value}</div>
    </div>
    {subtitle && <div style={{ fontSize:12, color, fontWeight:600 }}>{subtitle}</div>}
  </div>
)

// รับ approvedSkus = { sku: "approved"|"rejected", ... } จาก App
// รับ executedSkus = { sku: true, ... } จาก Optimizer
export default function Summary({ inv, summary, approvedSkus = {}, executedSkus = {} }) {
  if (!inv) return null

  // ── คำนวณ Vendor Simulation จาก inv ──
  const simData = useMemo(() => {
    const consignItems = inv.filter(i => i.contract_type !== "own")
    let totalLoss = 0, savedGain = 0, savedCost = 0, approvedCount = 0, rejectedCount = 0

    consignItems.forEach(item => {
      const loss = (item.stock * item.unit_price) || 0
      const cost = loss * 0.28
      const gain = loss - cost
      totalLoss += loss
      const st = (approvedSkus || {})[item.sku]
      if (st === "approved") { savedGain += gain; savedCost += cost; approvedCount++ }
      if (st === "rejected") rejectedCount++
    })

    return {
      totalItems:    consignItems.length,
      doNothingLoss: Math.round(totalLoss),
      savedGain:     Math.round(savedGain),
      savedCost:     Math.round(savedCost),
      approvedCount,
      rejectedCount,
      pendingCount:  consignItems.length - approvedCount - rejectedCount,
    }
  }, [inv, approvedSkus])

  // ── คำนวณ Optimizer stats แยกตาม policy ──
  // Smart Markdown = own stock → ต้องมี executedSkus (HQ approve แล้ว execute)
  // Smart Bundle   = consignment → push POS ได้เลย ไม่ต้อง approve
  const optData = useMemo(() => {
    if (!inv) return { markdownExecuted:0, markdownPending:0, markdownUplift:0, bundleExecuted:0, bundlePending:0, bundleUplift:0 }

    const markdownItems = inv.filter(i => i.strategy?.type === "markdown" && i.contract_type === "own")
    const bundleItems   = inv.filter(i => i.strategy?.type === "bundle"   && i.contract_type !== "own")

    // Markdown: นับเฉพาะที่ executed (HQ approve → execute)
    const mdExecuted = markdownItems.filter(i => executedSkus?.[i.sku])
    const mdPending  = markdownItems.filter(i => !executedSkus?.[i.sku])
    const mdUplift   = mdExecuted.reduce((s, i) => s + (i.strategy?.uplift_est || 0), 0)

    // Bundle: นับเฉพาะที่ vendor approved แล้ว (approvedSkus = "approved")
    const bdApproved = bundleItems.filter(i => approvedSkus?.[i.sku] === "approved")
    const bdPending  = bundleItems.filter(i => !approvedSkus?.[i.sku])
    const bdUplift   = bdApproved.reduce((s, i) => s + (i.strategy?.uplift_est || 0), 0)

    return {
      markdownExecuted: mdExecuted.length,
      markdownPending:  mdPending.length,
      markdownUplift:   Math.round(mdUplift),
      bundleExecuted:   bdApproved.length,
      bundlePending:    bdPending.length,
      bundleUplift:     Math.round(bdUplift),
      totalUplift:      Math.round(mdUplift + bdUplift),
    }
  }, [inv, executedSkus, approvedSkus])

  const totalBar = simData.doNothingLoss || 1
  const gainPct  = Math.round((simData.savedGain / totalBar) * 100)
  const costPct  = Math.round((simData.savedCost / totalBar) * 100)
  const lossPct  = 100 - gainPct - costPct

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:24, paddingBottom:40 }}>
      <style>{`@keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }`}</style>

      {/* ── Header ── */}
      <div style={{ marginBottom:4 }}>
        <h2 style={{ fontSize:26, fontWeight:900, color:"#fff", margin:0, letterSpacing:-0.5 }}>Summary Report</h2>
        <p style={{ fontSize:14, color:"#94A3B8", marginTop:6 }}>สรุปภาพรวม Vendor Simulation + Optimizer ทั้งสาขา</p>
      </div>

      {/* ── KPI Cards ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))", gap:16 }}>
        <SummaryCard title="Potential Loss (No Action)" prefix="−฿" value={simData.doNothingLoss.toLocaleString()} subtitle="ถ้าไม่จัดโปรฯ เลย" color={BRAND.red} icon="🛑" />
        <SummaryCard title="กู้คืนได้ (Approved)" prefix="+฿" value={simData.savedGain.toLocaleString()} subtitle={simData.approvedCount + " รายการ approved แล้ว"} color={BRAND.green} icon="✅" />
        <SummaryCard title="Total Uplift Est." prefix="฿" value={optData.totalUplift.toLocaleString()} subtitle={"Markdown " + optData.markdownExecuted + " + Bundle " + optData.bundleExecuted + " executed"} color={BRAND.cyan} icon="⚡" />
        <SummaryCard title="Consignment SKUs" value={simData.totalItems.toLocaleString()} subtitle={"Pending: " + simData.pendingCount + " | Approved: " + simData.approvedCount} color={BRAND.purple} icon="📦" />
      </div>

      {/* ── Approval Status ── */}
      <div style={{ background:"rgba(15,23,42,0.45)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:20, padding:"24px 28px", boxShadow:"0 8px 32px rgba(0,0,0,0.2)" }}>
        <div style={{ fontSize:13, fontWeight:800, color:"#F8FAFC", marginBottom:18, textTransform:"uppercase", letterSpacing:1 }}>Vendor Approval Status</div>
        <div style={{ display:"flex", gap:24, marginBottom:20, flexWrap:"wrap" }}>
          {[
            { label:"Approved", count:simData.approvedCount, color:BRAND.green },
            { label:"Rejected", count:simData.rejectedCount, color:BRAND.red },
            { label:"Pending",  count:simData.pendingCount,  color:BRAND.slate },
          ].map(b => (
            <div key={b.label} style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:10, height:10, borderRadius:"50%", background:b.color, boxShadow:"0 0 8px " + b.color }} />
              <span style={{ fontSize:13, color:"#94A3B8" }}>{b.label}</span>
              <span style={{ fontSize:16, fontWeight:900, color:b.color }}>{b.count}</span>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div style={{ width:"100%", height:16, background:"rgba(255,255,255,0.04)", borderRadius:8, display:"flex", overflow:"hidden" }}>
          {simData.approvedCount > 0 && <div style={{ width:(simData.approvedCount/simData.totalItems*100) + "%", background:BRAND.green, boxShadow:"0 0 12px " + BRAND.green + "80", transition:"width 0.8s ease" }} />}
          {simData.rejectedCount > 0 && <div style={{ width:(simData.rejectedCount/simData.totalItems*100) + "%", background:BRAND.red, transition:"width 0.8s ease" }} />}
          {simData.pendingCount  > 0 && <div style={{ width:(simData.pendingCount/simData.totalItems*100)  + "%", background:"rgba(255,255,255,0.08)" }} />}
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}>
          <span style={{ fontSize:11, color:"#475569" }}>0%</span>
          <span style={{ fontSize:11, color: simData.approvedCount === simData.totalItems ? BRAND.green : "#64748B", fontWeight:700 }}>
            {simData.totalItems > 0 ? Math.round(simData.approvedCount/simData.totalItems*100) : 0}% approved
          </span>
          <span style={{ fontSize:11, color:"#475569" }}>100%</span>
        </div>
      </div>

      {/* ── Financial Impact ── */}
      <div style={{ background:"rgba(15,23,42,0.45)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:20, padding:"28px 32px", boxShadow:"0 8px 32px rgba(0,0,0,0.2)" }}>
        <div style={{ fontSize:13, fontWeight:800, color:"#F8FAFC", marginBottom:20, textTransform:"uppercase", letterSpacing:1 }}>Financial Impact Projection</div>
        <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <span style={{ fontSize:13, fontWeight:700, color:"#CBD5E1" }}>✅ ACTION TAKEN — กู้คืน {gainPct}% + ต้นทุน {costPct}%</span>
              <span style={{ fontSize:14, fontWeight:800, color:BRAND.green }}>+฿{simData.savedGain.toLocaleString()}</span>
            </div>
            <div style={{ width:"100%", height:20, background:"rgba(255,255,255,0.05)", borderRadius:10, display:"flex", overflow:"hidden" }}>
              <div style={{ width:gainPct + "%", background:BRAND.green, boxShadow:"0 0 15px " + BRAND.green + "80", transition:"width 1s ease" }} />
              <div style={{ width:costPct + "%", background:BRAND.orange, transition:"width 1s ease" }} />
              {lossPct > 0 && <div style={{ flex:1, background:"rgba(255,0,51,0.15)" }} />}
            </div>
            <div style={{ display:"flex", gap:20, marginTop:8 }}>
              <span style={{ fontSize:11, color:"#64748B" }}><span style={{ color:BRAND.green, fontWeight:800 }}>■</span> Net Gain</span>
              <span style={{ fontSize:11, color:"#64748B" }}><span style={{ color:BRAND.orange, fontWeight:800 }}>■</span> Margin Cost</span>
              {lossPct > 0 && <span style={{ fontSize:11, color:"#64748B" }}><span style={{ color:BRAND.red, fontWeight:800, opacity:0.5 }}>■</span> Remaining Loss</span>}
            </div>
          </div>
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <span style={{ fontSize:13, fontWeight:700, color:"#CBD5E1" }}>🛑 DO NOTHING — สูญเสียเต็ม 100%</span>
              <span style={{ fontSize:14, fontWeight:800, color:BRAND.red }}>−฿{simData.doNothingLoss.toLocaleString()}</span>
            </div>
            <div style={{ width:"100%", height:20, background:"rgba(255,255,255,0.05)", borderRadius:10, overflow:"hidden" }}>
              <div style={{ width:"100%", height:"100%", background:BRAND.red, boxShadow:"0 0 15px " + BRAND.red + "80" }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Optimizer Execution — แยก Markdown vs Bundle ── */}
      <div style={{ background:"rgba(15,23,42,0.45)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:20, padding:"24px 28px", boxShadow:"0 8px 32px rgba(0,0,0,0.2)" }}>
        <div style={{ fontSize:13, fontWeight:800, color:"#F8FAFC", marginBottom:6, textTransform:"uppercase", letterSpacing:1 }}>Optimizer Execution</div>
        <div style={{ fontSize:12, color:"#64748B", marginBottom:20 }}>Smart Markdown ต้องรอ HQ Execute · Smart Bundle push POS ทันทีเมื่อ Vendor Approve</div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>

          {/* Markdown Block */}
          <div style={{ background:"rgba(0,0,0,0.3)", borderRadius:16, padding:"20px", border:"1px solid " + BRAND.orange + "30" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
              <span style={{ fontSize:14 }}>🏷️</span>
              <span style={{ fontSize:12, fontWeight:800, color:BRAND.orange, textTransform:"uppercase", letterSpacing:1 }}>Smart Markdown</span>
              <span style={{ fontSize:10, padding:"2px 8px", borderRadius:4, background:"rgba(255,255,255,0.06)", color:"#64748B", marginLeft:"auto" }}>Own Stock Only</span>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 }}>
              <div>
                <div style={{ fontSize:10, color:"#64748B", fontWeight:700, textTransform:"uppercase", marginBottom:4 }}>Executed</div>
                <div style={{ fontSize:26, fontWeight:900, color:BRAND.orange }}>{optData.markdownExecuted}</div>
              </div>
              <div>
                <div style={{ fontSize:10, color:"#64748B", fontWeight:700, textTransform:"uppercase", marginBottom:4 }}>Pending HQ</div>
                <div style={{ fontSize:26, fontWeight:900, color:"#94A3B8" }}>{optData.markdownPending}</div>
              </div>
            </div>
            <div style={{ paddingTop:12, borderTop:"1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ fontSize:10, color:"#64748B", fontWeight:700, textTransform:"uppercase", marginBottom:4 }}>Est. Uplift</div>
              <div style={{ fontSize:20, fontWeight:900, color:BRAND.green }}>฿{optData.markdownUplift.toLocaleString()}</div>
            </div>
          </div>

          {/* Bundle Block */}
          <div style={{ background:"rgba(0,0,0,0.3)", borderRadius:16, padding:"20px", border:"1px solid " + BRAND.cyan + "30" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
              <span style={{ fontSize:14 }}>📦</span>
              <span style={{ fontSize:12, fontWeight:800, color:BRAND.cyan, textTransform:"uppercase", letterSpacing:1 }}>Smart Bundle</span>
              <span style={{ fontSize:10, padding:"2px 8px", borderRadius:4, background:"rgba(255,255,255,0.06)", color:"#64748B", marginLeft:"auto" }}>Consignment</span>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 }}>
              <div>
                <div style={{ fontSize:10, color:"#64748B", fontWeight:700, textTransform:"uppercase", marginBottom:4 }}>Approved & Live</div>
                <div style={{ fontSize:26, fontWeight:900, color:BRAND.cyan }}>{optData.bundleExecuted}</div>
              </div>
              <div>
                <div style={{ fontSize:10, color:"#64748B", fontWeight:700, textTransform:"uppercase", marginBottom:4 }}>Pending Vendor</div>
                <div style={{ fontSize:26, fontWeight:900, color:"#94A3B8" }}>{optData.bundlePending}</div>
              </div>
            </div>
            <div style={{ paddingTop:12, borderTop:"1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ fontSize:10, color:"#64748B", fontWeight:700, textTransform:"uppercase", marginBottom:4 }}>Est. Uplift</div>
              <div style={{ fontSize:20, fontWeight:900, color:BRAND.green }}>฿{optData.bundleUplift.toLocaleString()}</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}