import React, { useMemo } from "react"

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
const SummaryCard = ({ title, value, subtitle, color, icon, prefix }) => (
    <div style={{
        background: "rgba(15, 23, 42, 0.45)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(255, 255, 255, 0.06)",
        borderTop: `2px solid ${color}`,
        borderRadius: 20,
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        cursor: "default"
    }}
        onMouseEnter={e => {
            e.currentTarget.style.transform = "translateY(-4px)"
            e.currentTarget.style.boxShadow = `0 12px 40px rgba(0,0,0,0.3), 0 0 20px ${color}33`
        }}
        onMouseLeave={e => {
            e.currentTarget.style.transform = "none"
            e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.2)"
        }}>
        <div style={{ position: "absolute", top: -15, right: -15, fontSize: 80, opacity: 0.05, filter: "grayscale(1)" }}>
            {icon}
        </div>
        <div style={{ fontSize: 12, fontWeight: 800, color: "#94A3B8", letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>
            {title}
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 8 }}>
            {prefix && <span style={{ fontSize: 24, fontWeight: 900, color }}>{prefix}</span>}
            <div style={{ fontSize: 34, fontWeight: 900, color: "#F8FAFC", textShadow: `0 0 20px ${color}66`, lineHeight: 1 }}>
                {value}
            </div>
        </div>
        {subtitle && (
            <div style={{ fontSize: 12, color: color, fontWeight: 600 }}>{subtitle}</div>
        )}
    </div>
)

export default function Summary({ inv }) {
    if (!inv) return null

    // ── คำนวณตัวเลขจำลองสำหรับ Vendor Simulation จากข้อมูล inv ──
    // (คัดกรองเฉพาะสินค้า Consignment)
    const simData = useMemo(() => {
        const consignItems = inv.filter(item => item.contract_type !== "own")
        let loss = 0;

        consignItems.forEach(item => {
            // ประเมินความเสียหาย = สต็อก * ราคา
            loss += (item.stock * item.unit_price) || 0;
        })

        const cost = loss * 0.25; // จำลองยอมเสีย Margin ประมาณ 25% เพื่อดันโปรโมชั่น
        const gain = loss - cost; // ยอดขายที่จะกู้กลับมาได้สุทธิ

        return {
            totalItems: consignItems.length,
            doNothingLoss: Math.round(loss),
            marginCost: Math.round(cost),
            netGain: Math.round(gain)
        }
    }, [inv])

    // คำนวณ % เพื่อวาดกราฟแท่งประเมินผล
    const totalBar = simData.doNothingLoss || 1;
    const gainPct = (simData.netGain / totalBar) * 100;
    const costPct = (simData.marginCost / totalBar) * 100;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingBottom: 40 }}>

            {/* ── HEADER ── */}
            <div style={{ marginBottom: 8 }}>
                <h2 style={{ fontSize: 26, fontWeight: 900, color: "#fff", margin: 0, letterSpacing: -0.5 }}>Vendor Simulation Summary</h2>
                <p style={{ fontSize: 14, color: "#94A3B8", marginTop: 6 }}>สรุปภาพรวมการจำลองผลกำไร/ขาดทุน จากสินค้าฝากขาย (Consignment)</p>
            </div>

            {/* ── KPI CARDS ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>

                <SummaryCard
                    title="Do Nothing Loss"
                    prefix="−฿"
                    value={simData.doNothingLoss.toLocaleString()}
                    subtitle="มูลค่าสูญเสีย หากไม่ทำอะไรเลย"
                    color={BRAND.red}
                    icon="🛑"
                />

                <SummaryCard
                    title="Estimated Net Gain"
                    prefix="+฿"
                    value={simData.netGain.toLocaleString()}
                    subtitle="เงินสุทธิที่จะกู้คืนมาได้ (ถ้าจัดโปรฯ)"
                    color={BRAND.green}
                    icon="✅"
                />

                <SummaryCard
                    title="Est. Margin Cost"
                    prefix="฿"
                    value={simData.marginCost.toLocaleString()}
                    subtitle="ต้นทุนที่ต้องยอมเสียเพื่อระบายสต็อก"
                    color={BRAND.orange}
                    icon="💸"
                />

                <SummaryCard
                    title="Consignment SKUs"
                    value={simData.totalItems.toLocaleString()}
                    subtitle="จำนวนรายการสินค้าฝากขายทั้งหมด"
                    color={BRAND.purple}
                    icon="📦"
                />
            </div>

            {/* ── FINANCIAL IMPACT BAR ── */}
            <div style={{
                background: "rgba(15, 23, 42, 0.45)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                border: "1px solid rgba(255, 255, 255, 0.06)",
                borderRadius: 20,
                padding: "28px 32px",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
                marginTop: 8
            }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#F8FAFC", marginBottom: 24, textTransform: "uppercase", letterSpacing: 1 }}>
                    Financial Impact Projection
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

                    {/* แถวที่ 1: ถ้าจัดโปรโมชั่น */}
                    <div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color: "#CBD5E1" }}>✅ ACTION TAKEN (กู้เงินคืนได้ {gainPct.toFixed(1)}%)</span>
                            <span style={{ fontSize: 13, fontWeight: 800, color: BRAND.green }}>+ ฿{simData.netGain.toLocaleString()}</span>
                        </div>
                        {/* หลอดกราฟรวม Gain & Cost */}
                        <div style={{ width: "100%", height: 18, background: "rgba(255,255,255,0.05)", borderRadius: 10, display: "flex", overflow: "hidden" }}>
                            <div style={{ width: `${gainPct}%`, background: BRAND.green, boxShadow: `0 0 15px ${BRAND.green}80` }} title="Net Gain" />
                            <div style={{ width: `${costPct}%`, background: BRAND.orange, boxShadow: `0 0 15px ${BRAND.orange}80` }} title="Margin Cost" />
                        </div>
                        <div style={{ display: "flex", gap: 20, marginTop: 8 }}>
                            <div style={{ fontSize: 11, color: "#94A3B8" }}><span style={{ color: BRAND.green, fontWeight: 800 }}>■</span> Net Gain</div>
                            <div style={{ fontSize: 11, color: "#94A3B8" }}><span style={{ color: BRAND.orange, fontWeight: 800 }}>■</span> Margin Cost</div>
                        </div>
                    </div>

                    {/* แถวที่ 2: ถ้าไม่ทำอะไรเลย */}
                    <div style={{ marginTop: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color: "#CBD5E1" }}>🛑 DO NOTHING (สูญเสียเต็มจำนวน 100%)</span>
                            <span style={{ fontSize: 13, fontWeight: 800, color: BRAND.red }}>− ฿{simData.doNothingLoss.toLocaleString()}</span>
                        </div>
                        <div style={{ width: "100%", height: 18, background: "rgba(255,255,255,0.05)", borderRadius: 10, overflow: "hidden" }}>
                            <div style={{ width: "100%", height: "100%", background: BRAND.red, boxShadow: `0 0 15px ${BRAND.red}80` }} title="Total Loss" />
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}