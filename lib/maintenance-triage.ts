// Reconstructed from the production build (module 33761).
const t = [
  "flood",
  "burst",
  "gas leak",
  "gas smell",
  "smoke",
  "fire",
  "spark",
  "sparking",
  "electric shock",
  "shock",
  "exposed wire",
  "no power",
  "power outage",
  "sewage",
  "overflow",
  "no water",
  "leaking everywhere",
  "carbon monoxide",
  "hazard",
  "not safe",
];
const a = [
  "leak",
  "no hot water",
  "not cooling",
  "no cooling",
  "no ac",
  "no air condition",
  "won't lock",
  "cannot lock",
  "can't lock",
  "door won't",
  "not working",
  "broken",
  "no heating",
  "blocked",
  "clogged",
  "won't flush",
];
const n = [
  "cosmetic",
  "paint",
  "scratch",
  "touch up",
  "squeak",
  "light bulb",
  "bulb",
  "minor",
  "loose handle",
  "repaint",
];
const r = {
  PLUMBING: ["plumb", "pipe", "drain", "sanitary"],
  ELECTRICAL: ["electric", "wiring", "electrician"],
  HVAC: ["hvac", "air condition", "ac ", "cooling", "heating", "refrigeration"],
  STRUCTURAL: ["structur", "mason", "carpenter", "carpentry", "builder", "construction"],
  APPLIANCE: ["appliance", "white goods", "technician"],
  OTHER: ["handyman", "general", "maintenance", "facility"],
};
function i(e, t) {
  return t.filter((t) => e.includes(t));
}
export function rankVendors(e, t) {
  const a = r[t];
  return e
    .filter((e) => {
      var a;
      let n;
      a = e.trade;
      n = a.toLowerCase();
      return !!r[t].some((e) => n.includes(e)) || r.OTHER.some((e) => n.includes(e));
    })
    .map((e) => ({ ...e, isSpecialist: a.some((t) => e.trade.toLowerCase().includes(t)) }))
    .sort((e, t) =>
      e.isSpecialist !== t.isSpecialist
        ? e.isSpecialist
          ? -1
          : 1
        : (t.avgRating ?? -1) !== (e.avgRating ?? -1)
          ? (t.avgRating ?? -1) - (e.avgRating ?? -1)
          : t.ratingCount - e.ratingCount,
    );
}
export function suggestPriority(e) {
  const r = `${e.title} ${e.description ?? ""}`.toLowerCase();
  const o = i(r, t);
  if (o.length > 0) {
    return { priority: "URGENT", reason: "Emergency keywords detected", signals: o };
  }
  const s = i(r, a);
  if (s.length > 0) {
    return { priority: "HIGH", reason: "Service-affecting issue", signals: s };
  }
  const l = i(r, n);
  return l.length > 0
    ? { priority: "LOW", reason: "Minor / cosmetic issue", signals: l }
    : { priority: "MEDIUM", reason: "No priority signals; default", signals: [] };
}
