export const T = {
  bg0: "#FAFCFF",          // Main page background (soft blueish white)
  bg1: "#FFFFFF",          // Sidebar & header background
  bg2: "#F3F7FA",          // Hover states / secondary bg
  bg3: "#E5EDF5",          // Tertiary background
  card: "rgba(255, 255, 255, 0.8)", // Glassmorphism cards
  border: "#E2E8F0",       // Soft borders
  borderHi: "#CBD5E1",     // Highlighted borders
  txt: "#0F172A",          // Primary text (slate-900)
  txt2: "#475569",         // Secondary text (slate-600)
  txt3: "#94A3B8",         // Tertiary text (slate-400)

  // Primary Gradient Brand Color
  accent: "#3B82F6",       
  accentHi: "#2563EB",     
  accentSoft: "rgba(59,130,246,0.08)",
  gradient: "linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)",

  // Status colors (vibrant but professional on light bg)
  green: "#10B981", greenSoft: "rgba(16,185,129,0.1)",
  red: "#EF4444",   redSoft: "rgba(239,68,68,0.1)",
  amber: "#F59E0B", amberSoft: "rgba(245,158,11,0.1)",
  purple: "#8B5CF6", purpleSoft: "rgba(139,92,246,0.1)",
  teal: "#14B8A6",   tealSoft: "rgba(20,184,166,0.1)",

  // Premium Shadows
  shadowSm: "0 2px 8px rgba(15, 23, 42, 0.04)",
  shadowMd: "0 8px 24px rgba(15, 23, 42, 0.06)",
  shadowLg: "0 16px 48px rgba(15, 23, 42, 0.08)",
}

export const RISK = {
  critical: { c: T.red,   soft: T.redSoft,   hex: [239, 68, 68] },
  high:     { c: T.amber, soft: T.amberSoft, hex: [245, 158, 11] },
  medium:   { c: "#EAB308", soft: "rgba(234,179,8,0.1)", hex: [234, 179, 8] },
  low:      { c: T.green, soft: T.greenSoft, hex: [16, 185, 129] },
}
