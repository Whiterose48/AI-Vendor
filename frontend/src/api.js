const BASE = process.env.REACT_APP_API_URL || "http://localhost:8000"

async function req(path) {
  const r = await fetch(BASE + path)
  if (!r.ok) throw new Error(`API ${r.status}: ${path}`)
  return r.json()
}

export const api = {
  get: (path) => req(path),
  health: () => req("/"),
  branches: (p, l, o) => req(`/api/branches${p && p !== "All Provinces" ? `?province=${encodeURIComponent(p)}&limit=${l || 100}&offset=${o || 0}` : `?limit=${l || 100}&offset=${o || 0}`}`),
  branchesMap: (p) => req(`/api/branches/map${p && p !== "All Provinces" ? `?province=${encodeURIComponent(p)}` : ""}`),
  provinces: () => req("/api/branches/provinces"),
  products: () => req("/api/products"),
  inventory: (id) => req(`/api/inventory/${id}`),
  optimize: (id) => req(`/api/optimize/${id}`),
  vendorSim: (id) => req(`/api/vendor-sim/${id}`),
  modelMetrics: () => req("/api/model/metrics"),
  featureImp: () => req("/api/model/feature-importance"),
}