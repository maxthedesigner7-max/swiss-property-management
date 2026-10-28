// Keyword lists for suggesting a maintenance request's priority from its text.
const EMERGENCY_KEYWORDS = [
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
const SERVICE_AFFECTING_KEYWORDS = [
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
const MINOR_KEYWORDS = [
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

// Words in a vendor's trade that mark them as suited to each maintenance category.
const TRADE_KEYWORDS: Record<string, string[]> = {
  PLUMBING: ["plumb", "pipe", "drain", "sanitary"],
  ELECTRICAL: ["electric", "wiring", "electrician"],
  HVAC: ["hvac", "air condition", "ac ", "cooling", "heating", "refrigeration"],
  STRUCTURAL: ["structur", "mason", "carpenter", "carpentry", "builder", "construction"],
  APPLIANCE: ["appliance", "white goods", "technician"],
  OTHER: ["handyman", "general", "maintenance", "facility"],
};

function matchingKeywords(text: string, keywords: string[]) {
  return keywords.filter((keyword) => text.includes(keyword));
}

export interface RankableVendor {
  trade: string;
  avgRating: number | null;
  ratingCount: number;
}

/**
 * Vendors who can take a request in this category: specialists for the category
 * first, then general handymen; within each group by rating, then number of ratings.
 */
export function rankVendors<T extends RankableVendor>(vendors: T[], category: string) {
  const specialistKeywords = TRADE_KEYWORDS[category];
  return vendors
    .filter((vendor) => {
      const trade = vendor.trade.toLowerCase();
      return specialistKeywords.some((keyword) => trade.includes(keyword)) || TRADE_KEYWORDS.OTHER.some((keyword) => trade.includes(keyword));
    })
    .map((vendor) => ({
      ...vendor,
      isSpecialist: specialistKeywords.some((keyword) => vendor.trade.toLowerCase().includes(keyword)),
    }))
    .sort((a, b) =>
      a.isSpecialist !== b.isSpecialist
        ? a.isSpecialist
          ? -1
          : 1
        : (b.avgRating ?? -1) !== (a.avgRating ?? -1)
          ? (b.avgRating ?? -1) - (a.avgRating ?? -1)
          : b.ratingCount - a.ratingCount,
    );
}

export type SuggestedPriority = "URGENT" | "HIGH" | "MEDIUM" | "LOW";

/** Suggests a priority from keywords in the request's title and description, with the words that triggered it. */
export function suggestPriority(request: { title: string; description?: string | null }): {
  priority: SuggestedPriority;
  reason: string;
  signals: string[];
} {
  const text = `${request.title} ${request.description ?? ""}`.toLowerCase();
  const emergencySignals = matchingKeywords(text, EMERGENCY_KEYWORDS);
  if (emergencySignals.length > 0) {
    return { priority: "URGENT", reason: "Emergency keywords detected", signals: emergencySignals };
  }
  const serviceSignals = matchingKeywords(text, SERVICE_AFFECTING_KEYWORDS);
  if (serviceSignals.length > 0) {
    return { priority: "HIGH", reason: "Service-affecting issue", signals: serviceSignals };
  }
  const minorSignals = matchingKeywords(text, MINOR_KEYWORDS);
  return minorSignals.length > 0
    ? { priority: "LOW", reason: "Minor / cosmetic issue", signals: minorSignals }
    : { priority: "MEDIUM", reason: "No priority signals; default", signals: [] };
}
