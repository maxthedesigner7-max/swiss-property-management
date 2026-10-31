"use client";
// Reconstructed from the production build (module 280811).
import {
  Bookmark,
  Buildings,
  CaretDown,
  CaretRight,
  CaretUp,
  FloppyDisk,
  GridFour,
  List,
  MagnifyingGlass,
  MapPin,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SafeImage } from "@/components/ui/safe-image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency, propertyTypeLabel } from "@/lib/utils";
function N(e) {
  return `saved_searches_${e}`;
}
function y(e) {
  try {
    const t = localStorage.getItem(N(e));
    return t ? JSON.parse(t) : [];
  } catch {
    return [];
  }
}
function M({ context, fields, values, onChange, onApply }) {
  const [i, c] = useState(false);
  const [d, m] = useState(() => y(context));
  const [o, u] = useState("");
  const [h, CP] = useState(false);
  const g = Object.values(values).some((e) => e);
  const f = (e, t) => {
    onChange({ ...values, [e]: t });
  };
  const b = () => {
    var t;
    let a;
    let l;
    if (!o.trim()) {
      return;
    }
    const n = Object.fromEntries(Object.entries(values).filter(([, e]) => e));
    t = o.trim();
    a = y(context);
    l = [
      { id: Date.now().toString(36), name: t, params: n, createdAt: new Date().toISOString() },
      ...a,
    ].slice(0, 8);
    localStorage.setItem(N(context), JSON.stringify(l));
    m(y(context));
    u("");
    CP(false);
  };
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl transition-colors"
        onClick={() => c((e) => !e)}
      >
        <div className="flex items-center gap-2">
          <span>Filters</span>
          {g && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-bold">
              {Object.values(values).filter(Boolean).length}
            </span>
          )}
        </div>
        {i ? (
          <CaretUp className="w-4 h-4 text-zinc-400" />
        ) : (
          <CaretDown className="w-4 h-4 text-zinc-400" />
        )}
      </button>
      {i && (
        <div className="border-t border-zinc-100 dark:border-zinc-800 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {fields.map((e) => (
              <div key={e.key}>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                  {e.label}
                </label>
                {e.type === "select" ? (
                  <select
                    value={values[e.key] ?? ""}
                    onChange={(t) => f(e.key, t.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All</option>
                    {e.options?.map((e) => (
                      <option key={e.value} value={e.value}>
                        {e.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={e.type}
                    value={values[e.key] ?? ""}
                    onChange={(t) => f(e.key, t.target.value)}
                    placeholder={e.placeholder ?? `Funnel by ${e.label.toLowerCase()}…`}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button size="sm" onClick={onApply}>
              Apply Filters
            </Button>
            {g && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  onChange(Object.fromEntries(fields.map((e) => [e.key, ""])));
                  onApply();
                }}
              >
                Clear All
              </Button>
            )}
            {g && (
              <Button size="sm" variant="outline" onClick={() => CP((e) => !e)} className="gap-1.5">
                <FloppyDisk className="w-3.5 h-3.5" />
                Save Search
              </Button>
            )}
          </div>
          {h && (
            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={o}
                onChange={(e) => u(e.target.value)}
                placeholder="Name this search…"
                className="flex-1 rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => e.key === "Enter" && b()}
                autoFocus={true}
              />
              <Button size="sm" onClick={b} disabled={!o.trim()}>
                Save
              </Button>
            </div>
          )}
          {d.length > 0 && (
            <div>
              <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 mb-2 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5" />
                Saved searches
              </p>
              <div className="flex flex-wrap gap-2">
                {d.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center gap-1 bg-zinc-50 dark:bg-zinc-800 rounded-full pl-3 pr-1.5 py-1 border border-zinc-200 dark:border-zinc-700"
                  >
                    <button
                      onClick={() => {
                        onChange({
                          ...Object.fromEntries(fields.map((e) => [e.key, ""])),
                          ...a.params,
                        });
                        onApply();
                        c(false);
                      }}
                      className="text-xs text-zinc-700 dark:text-zinc-300 hover:text-blue-700 dark:hover:text-blue-400 font-medium"
                    >
                      {a.name}
                    </button>
                    <button aria-label={`Delete saved view ${a.name}`}
                      onClick={() => {
                        var t;
                        let l;
                        t = a.id;
                        return void ((l = y(context).filter((e) => e.id !== t)),
                        localStorage.setItem(N(context), JSON.stringify(l)),
                        m(y(context)));
                      }}
                      className="p-0.5 text-zinc-300 dark:text-zinc-600 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                    >
                      <Trash className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
const w = [
  { key: "city", label: "City", type: "text", placeholder: "e.g. Dubai Marina" },
  { key: "minUnits", label: "Min Units", type: "number", placeholder: "e.g. 3" },
  { key: "minOccupancy", label: "Min Occupancy %", type: "number", placeholder: "e.g. 80" },
];
const k = [
  "APARTMENT",
  "VILLA",
  "TOWNHOUSE",
  "STUDIO",
  "PENTHOUSE",
  "DUPLEX",
  "LOFT",
  "HOTEL_APARTMENT",
  "OFFICE",
  "RETAIL",
  "WAREHOUSE",
  "MIXED_USE",
  "LAND",
];
const z = ["Ajman", "Dubai", "Sharjah", "Abu Dhabi", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"];
function C({ property }) {
  const a = property.units.filter((e) => e.status === "OCCUPIED").length;
  const r = property.units.length;
  const c = r > 0 ? Math.round((a / r) * 100) : 0;
  const d = property.units
    .filter((e) => e.status === "OCCUPIED")
    .reduce((e, t) => e + Number(t.rentAmount), 0);
  const m = (function (e) {
    switch (e) {
      case "VILLA":
        return "from-emerald-400 to-emerald-600";
      case "APARTMENT":
      case "STUDIO":
      case "PENTHOUSE":
      case "DUPLEX":
        return "from-blue-400 to-blue-600";
      case "OFFICE":
        return "from-purple-400 to-purple-600";
      case "RETAIL":
        return "from-orange-400 to-orange-600";
      case "MIXED_USE":
        return "from-indigo-400 to-indigo-600";
      case "TOWNHOUSE":
        return "from-teal-400 to-teal-600";
      case "WAREHOUSE":
        return "from-amber-400 to-amber-600";
      default:
        return "from-zinc-400 to-zinc-600";
    }
  })(property.type);
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-100 dark:border-zinc-700 overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-200">
      <div className="relative h-24 bg-zinc-100 flex-shrink-0 overflow-hidden">
        {property.images && property.images.length > 0 ? (
          <>
            <SafeImage
              src={property.images[0]}
              alt={property.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </>
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${m} flex items-center justify-center`}>
            <Buildings className="w-10 h-10 text-white/80" />
          </div>
        )}
        <div className="absolute top-3 right-3 z-10">
          <span className="text-xs font-semibold text-white bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full">
            {propertyTypeLabel(property.type)}
          </span>
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1 gap-3">
        <div>
          <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-base leading-tight mb-1">
            {property.name}
          </h3>
          <div className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">
              {property.street}
              {", "}
              {property.city}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {property.emirate && (
            <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded-full">
              {property.emirate}
            </span>
          )}
          {property.country && (
            <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded-full">
              {property.country}
            </span>
          )}
        </div>
        <div className="grid grid-cols-3 divide-x divide-border text-center mt-3 mb-2">
          <div>
            <p className="text-sm font-medium">{a}</p>
            <p className="text-xs text-muted-foreground">Occupied</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">{r - a}</p>
            <p className="text-xs text-muted-foreground">Vacant</p>
          </div>
          <div>
            <p className="text-sm font-medium">{formatCurrency(d)}</p>
            <p className="text-xs text-muted-foreground">AED/mo</p>
          </div>
        </div>
        {r > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-zinc-100 dark:bg-zinc-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${c}%` }}
              />
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 w-8 text-right">{c}%</span>
          </div>
        )}
        <div className="mt-auto pt-1">
          <Link
            href={`/properties/${property.id}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
          >
            View Details
            <CaretRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
export function PropertiesList({ initialProperties }) {
  const [s, d] = useState("");
  const [m, u] = useState("ALL");
  const [b, v] = useState("ALL");
  const [H, j] = useState({ city: "", minUnits: "", minOccupancy: "" });
  const [A, E] = useState("grid");
  const [V, Z] = useState("name");
  const N = useMemo(
    () =>
      [
        ...initialProperties.filter((e) => {
          const t = s.toLowerCase();
          const a =
            !t ||
            e.name.toLowerCase().includes(t) ||
            e.street.toLowerCase().includes(t) ||
            e.city.toLowerCase().includes(t);
          const l = m === "ALL" || e.type === m;
          const r = b === "ALL" || e.emirate?.toLowerCase() === b.toLowerCase();
          const n = !H.city || e.city?.toLowerCase().includes(H.city.toLowerCase());
          const i = e.units.length;
          const c = e.units.filter((e) => e.status === "OCCUPIED").length;
          const d = !H.minUnits || i >= parseInt(H.minUnits);
          const o = !H.minOccupancy || (i > 0 ? (c / i) * 100 : 0) >= parseInt(H.minOccupancy);
          return a && l && r && n && d && o;
        }),
      ].sort((e, t) => {
        switch (V) {
          case "name":
            return e.name.localeCompare(t.name);
          case "units":
            return t.units.length - e.units.length;
          case "occupancy": {
            const a =
              e.units.length > 0
                ? e.units.filter((e) => e.status === "OCCUPIED").length / e.units.length
                : 0;
            return (
              (t.units.length > 0
                ? t.units.filter((e) => e.status === "OCCUPIED").length / t.units.length
                : 0) - a
            );
          }
          case "revenue": {
            const a = e.units
              .filter((e) => e.status === "OCCUPIED")
              .reduce((e, t) => e + Number(t.rentAmount), 0);
            return (
              t.units
                .filter((e) => e.status === "OCCUPIED")
                .reduce((e, t) => e + Number(t.rentAmount), 0) - a
            );
          }
          default:
            return 0;
        }
      }),
    [initialProperties, s, m, b, H, V],
  );
  return (
    <div className="flex-1 p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {initialProperties.length} {initialProperties.length === 1 ? "property" : "properties"}
          {" in portfolio"}
        </p>
        <div className="flex items-center gap-2 ml-auto">
          <Select value={V} onValueChange={(e) => Z(e)}>
            <SelectTrigger aria-label="Sort by" className="w-36 h-9 text-sm">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="occupancy">Occupancy %</SelectItem>
              <SelectItem value="revenue">Revenue</SelectItem>
              <SelectItem value="units">Unit Count</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center border border-border rounded-md overflow-hidden">
            <button
              onClick={() => E("grid")}
              className={`p-1.5 ${A === "grid" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              aria-label="Grid view"
            >
              <GridFour className="w-4 h-4" />
            </button>
            <button
              onClick={() => E("list")}
              className={`p-1.5 ${A === "list" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <Link href="/properties/new">
            <Button>
              <Plus className="w-4 h-4" />
              Add Property
            </Button>
          </Link>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          <Input
            placeholder="Search by name or address…"
            value={s}
            onChange={(e) => d(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={m} onValueChange={u}>
          <SelectTrigger aria-label="Filter by type" className="w-full sm:w-44">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Types</SelectItem>
            {k.map((e) => (
              <SelectItem key={e} value={e}>
                {propertyTypeLabel(e)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={b} onValueChange={v}>
          <SelectTrigger aria-label="Filter by emirate" className="w-full sm:w-44">
            <SelectValue placeholder="All Emirates" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Emirates</SelectItem>
            {z.map((e) => (
              <SelectItem key={e} value={e}>
                {e}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <M context="properties" fields={w} values={H} onChange={j} onApply={() => {}} />
      {initialProperties.length > 0 && (
        <p className="text-xs text-zinc-400 dark:text-zinc-500 -mt-2">
          {N.length} {N.length === 1 ? "property" : "properties"}
          {" found"}
        </p>
      )}
      {initialProperties.length === 0 ? (
        <div className="text-center py-20">
          <Buildings className="w-14 h-14 text-zinc-200 dark:text-zinc-700 mx-auto mb-4" />
          <p className="text-lg font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
            No properties yet
          </p>
          <p className="text-sm text-zinc-400 dark:text-zinc-500 mb-5">
            Add your first property to get started
          </p>
          <Link href="/properties/new">
            <Button>
              <Plus className="w-4 h-4" />
              Add Property
            </Button>
          </Link>
        </div>
      ) : N.length === 0 ? (
        <div className="text-center py-16">
          <MagnifyingGlass className="w-10 h-10 text-zinc-200 dark:text-zinc-700 mx-auto mb-3" />
          <p className="text-base font-medium text-zinc-500 dark:text-zinc-400">
            No properties match your filters
          </p>
          <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-1">
            Try adjusting your search or filter criteria
          </p>
        </div>
      ) : A === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {N.map((e) => (
            <C key={e.id} property={e} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="text-left text-xs text-muted-foreground uppercase tracking-wide">
                <th className="px-4 py-2.5 font-medium">Property</th>
                <th className="px-4 py-2.5 font-medium hidden sm:table-cell">Address</th>
                <th className="px-4 py-2.5 font-medium hidden md:table-cell">Type</th>
                <th className="px-4 py-2.5 font-medium">Units</th>
                <th className="px-4 py-2.5 font-medium hidden lg:table-cell">Occupancy</th>
                <th className="px-4 py-2.5 font-medium hidden md:table-cell">AED/mo</th>
                <th className="px-4 py-2.5 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-background">
              {N.map((e) => {
                const a = e.units.filter((e) => e.status === "OCCUPIED").length;
                const r = e.units.length;
                const n = r > 0 ? Math.round((a / r) * 100) : 0;
                const s = e.units
                  .filter((e) => e.status === "OCCUPIED")
                  .reduce((e, t) => e + Number(t.rentAmount), 0);
                return (
                  <tr key={e.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground max-w-[160px]">
                      <span className="truncate block">{e.name}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell max-w-[180px]">
                      <span className="truncate block">
                        {e.street}
                        {", "}
                        {e.city}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded-full whitespace-nowrap">
                        {propertyTypeLabel(e.type)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {a}/{r}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell min-w-[120px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-zinc-100 dark:bg-zinc-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${n}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground dark:text-zinc-400 w-8 text-right">
                          {n}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium hidden md:table-cell whitespace-nowrap">
                      {formatCurrency(s)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/properties/${e.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                      >
                        View
                        <CaretRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
