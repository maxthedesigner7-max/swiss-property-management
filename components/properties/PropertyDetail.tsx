"use client";
// Reconstructed from the production build (module 517191).
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Buildings,
  CheckCircle,
  CircleNotch,
  CreditCard,
  House,
  MapPin,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SafeImage } from "@/components/ui/safe-image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, getInitials, propertyTypeLabel, unitTypeLabel } from "@/lib/utils";
const y = z.object({
  unitNumber: z.string().min(1, "Unit number required"),
  floor: z.string().optional(),
  type: z.enum([
    "STUDIO",
    "ONE_BR",
    "TWO_BR",
    "THREE_BR",
    "FOUR_BR_PLUS",
    "PENTHOUSE",
    "DUPLEX",
    "VILLA",
    "TOWNHOUSE",
    "LOFT",
    "COMMERCIAL",
    "RETAIL",
    "OFFICE",
  ]),
  sizeSqm: z.string().optional(),
  rentAmount: z.string().min(1, "Rent amount required"),
  description: z.string().optional(),
});
function CW({ open, onOpenChange, propertyId, onSuccess }) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(y) });
  const m = async (e) => {
    if (
      (
        await fetch("/api/units", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            propertyId: propertyId,
            unitNumber: e.unitNumber,
            floor: e.floor ? parseInt(e.floor) : null,
            type: e.type,
            sizeSqm: e.sizeSqm ? parseFloat(e.sizeSqm) : null,
            rentAmount: parseFloat(e.rentAmount),
            description: e.description,
          }),
        })
      ).ok
    ) {
      reset();
      onOpenChange(false);
      onSuccess();
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Unit</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(m)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Unit Number *</Label>
              <Input placeholder="e.g. 1A" {...register("unitNumber")} />
              {errors.unitNumber && (
                <p className="text-xs text-red-500">{errors.unitNumber.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Floor</Label>
              <Input type="number" placeholder="0" {...register("floor")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Unit Type *</Label>
            <Select onValueChange={(e) => setValue("type", e)}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="STUDIO">Studio</SelectItem>
                <SelectItem value="ONE_BR">1 BHK</SelectItem>
                <SelectItem value="TWO_BR">2 BHK</SelectItem>
                <SelectItem value="THREE_BR">3 BHK</SelectItem>
                <SelectItem value="FOUR_BR_PLUS">4 BHK+</SelectItem>
                <SelectItem value="PENTHOUSE">Penthouse</SelectItem>
                <SelectItem value="DUPLEX">Duplex</SelectItem>
                <SelectItem value="VILLA">Villa</SelectItem>
                <SelectItem value="TOWNHOUSE">Townhouse</SelectItem>
                <SelectItem value="LOFT">Loft</SelectItem>
                <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                <SelectItem value="RETAIL">Retail</SelectItem>
                <SelectItem value="OFFICE">Office</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && <p className="text-xs text-red-500">{errors.type.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Size (m²)</Label>
              <Input type="number" step="0.1" placeholder="65" {...register("sizeSqm")} />
            </div>
            <div className="space-y-2">
              <Label>Monthly Rent (AED) *</Label>
              <Input type="number" step="0.01" placeholder="1800" {...register("rentAmount")} />
              {errors.rentAmount && (
                <p className="text-xs text-red-500">{errors.rentAmount.message}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Unit"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
function M({ unit }) {
  const a = unit.leases[0]?.tenant;
  const l = (function (e) {
    switch (e) {
      case "OCCUPIED":
        return "border-l-emerald-500 dark:border-l-emerald-600";
      case "VACANT":
        return "border-l-amber-400 dark:border-l-amber-500";
      case "MAINTENANCE":
        return "border-l-red-500 dark:border-l-red-600";
      default:
        return "border-l-zinc-300 dark:border-l-zinc-700";
    }
  })(unit.status);
  return (
    <Link href={`/units/${unit.id}`}>
      <div
        className={`
          bg-white dark:bg-zinc-900 rounded-xl border border-l-4 ${l} border-zinc-100 dark:border-zinc-800
          shadow-sm hover:shadow-md transition-shadow duration-200
          flex flex-col overflow-hidden cursor-pointer
        `}
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div>
            <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
              {"Unit "}
              {unit.unitNumber}
            </p>
            {unit.floor !== null && (
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                {"Floor "}
                {unit.floor}
              </p>
            )}
          </div>
          <StatusBadge status={unit.status} />
        </div>
        <div className="px-4 pb-3 space-y-1.5 text-sm flex-1">
          <div className="flex justify-between">
            <span className="text-zinc-400 dark:text-zinc-500">Type</span>
            <span className="text-zinc-700 dark:text-zinc-300 font-medium">
              {unitTypeLabel(unit.type)}
            </span>
          </div>
          {unit.sizeSqm !== null && (
            <div className="flex justify-between">
              <span className="text-zinc-400 dark:text-zinc-500">Size</span>
              <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                {unit.sizeSqm}
                {" m²"}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-zinc-400 dark:text-zinc-500">Rent</span>
            <span className="text-zinc-900 dark:text-zinc-100 font-semibold">
              {formatCurrency(Number(unit.rentAmount))}/mo
            </span>
          </div>
        </div>
        {a ? (
          <div className="flex items-center gap-2 px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/60 border-t border-zinc-100 dark:border-zinc-800">
            <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center text-xs font-bold flex-shrink-0">
              {getInitials(`${a.firstName} ${a.lastName}`)}
            </div>
            <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate">
              {a.firstName} {a.lastName}
            </span>
          </div>
        ) : (
          <div className="px-4 py-2.5 border-t border-zinc-100 dark:border-zinc-800">
            <span className="text-xs text-zinc-300 dark:text-zinc-600 italic">No tenant</span>
          </div>
        )}
      </div>
    </Link>
  );
}
function Z({ icon, iconBg, value, label }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm p-5 flex items-center gap-4">
      <div
        className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 ${iconBg}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 leading-none">{value}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{label}</p>
      </div>
    </div>
  );
}
export function PropertyDetail({ id }) {
  const x = useRouter();
  const [CP, g] = useState(null);
  const [b, f] = useState(true);
  const [v, j] = useState(false);
  const [N, E] = useState(0);
  const [y, H] = useState({ open: false, message: "", onConfirm: () => {} });
  const C = () => {
    fetch(`/api/properties/${id}`)
      .then((e) => (e.ok ? e.json() : null))
      .then((e) => {
        g(e && !e.error ? e : null);
        f(false);
      })
      .catch(() => f(false));
  };
  useEffect(() => {
    C();
  }, [id]);
  const V = () => {
    H({
      open: true,
      message: "Delete this property and all its units?",
      onConfirm: async () => {
        await fetch(`/api/properties/${id}`, { method: "DELETE" });
        x.push("/properties");
      },
    });
  };
  if (b) {
    return (
      <div className="p-6 space-y-5 animate-pulse">
        <div className="h-40 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        <div className="grid grid-cols-3 gap-4">
          {[undefined, undefined, undefined].map((e, a) => (
            <div key={a} className="h-20 bg-zinc-100 dark:bg-zinc-800/60 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }
  if (!CP) {
    return (
      <div className="p-6 text-red-500 dark:text-red-400 font-medium">Property not found.</div>
    );
  }
  const L = CP.units.filter((e) => e.status === "OCCUPIED").length;
  const I = CP.units.length;
  const S = CP.units
    .filter((e) => e.status === "OCCUPIED")
    .reduce((e, t) => e + Number(t.rentAmount), 0);
  const R = (function (e) {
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
  })(CP.type);
  return (
    <div className="flex-1 p-6 space-y-6">
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm overflow-hidden">
        {CP.images && CP.images.length > 0 ? (
          <div className="relative h-64 sm:h-80 bg-zinc-900 group">
            <SafeImage
              src={CP.images[N]}
              alt={`${CP.name} hero`}
              className="w-full h-full object-cover opacity-85 transition-all duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/40" />
            {CP.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => E((e) => (e === 0 ? CP.images.length - 1 : e - 1))}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/60 transition-colors text-lg"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => E((e) => (e === CP.images.length - 1 ? 0 : e + 1))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/60 transition-colors text-lg"
                >
                  ›
                </button>
                <div className="absolute bottom-4 right-4 flex gap-1.5 z-10">
                  {CP.images.map((e, a) => (
                    <button
                      key={a}
                      onClick={() => E(a)}
                      className={`w-12 h-9 rounded overflow-hidden border-2 transition-all ${N === a ? "border-blue-500 scale-105" : "border-white/40 hover:border-white"}`}
                    >
                      <img src={e} alt="thumb" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="absolute top-4 right-4 flex gap-2 z-10">
              <Link href={`/properties/${id}/edit`}>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30 hover:text-white"
                >
                  <PencilSimple className="w-4 h-4" />
                  Edit
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={V}
                className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-red-500/80 hover:border-red-400 hover:text-white"
              >
                <Trash className="w-4 h-4" />
                Delete
              </Button>
            </div>
            <div className="absolute bottom-5 left-6 space-y-2 z-10">
              <span className="text-xs font-semibold text-white bg-blue-500/90 px-2.5 py-1 rounded-full">
                {propertyTypeLabel(CP.type)}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white drop-shadow-sm">
                {CP.name}
              </h2>
            </div>
          </div>
        ) : (
          <div className={`relative h-40 bg-gradient-to-br ${R} flex items-end px-6 pb-5`}>
            <div className="absolute top-4 right-4 flex gap-2">
              <Link href={`/properties/${id}/edit`}>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30 hover:text-white"
                >
                  <PencilSimple className="w-4 h-4" />
                  Edit
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={V}
                className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-red-500/80 hover:border-red-400 hover:text-white"
              >
                <Trash className="w-4 h-4" />
                Delete
              </Button>
            </div>
            <div className="space-y-2">
              <span className="text-xs font-semibold text-white bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full">
                {propertyTypeLabel(CP.type)}
              </span>
              <h2 className="text-2xl font-bold text-white drop-shadow-sm">{CP.name}</h2>
            </div>
          </div>
        )}
        <div className="px-6 py-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            <MapPin className="w-4 h-4 text-zinc-400" />
            <span>
              {CP.street}
              {", "}
              {CP.zip} {CP.city}
            </span>
          </div>
          {CP.emirate && (
            <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2.5 py-1 rounded-full">
              {CP.emirate}
            </span>
          )}
          {CP.country && (
            <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2.5 py-1 rounded-full">
              {CP.country}
            </span>
          )}
          {CP.description && (
            <p className="w-full text-sm text-zinc-500 dark:text-zinc-400 mt-1">{CP.description}</p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Z
          icon={<Buildings className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
          iconBg="bg-blue-50 dark:bg-blue-950/30"
          value={String(I)}
          label="Total Units"
        />
        <Z
          icon={<CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
          iconBg="bg-emerald-50 dark:bg-emerald-950/30"
          value={`${L} / ${I}`}
          label="Occupied Units"
        />
        <Z
          icon={<CreditCard className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
          iconBg="bg-purple-50 dark:bg-purple-950/30"
          value={formatCurrency(S)}
          label="Monthly Revenue"
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <House className="w-4 h-4 text-zinc-500" />
            Units
          </h3>
          <Button size="sm" onClick={() => j(true)}>
            <Plus className="w-4 h-4" />
            Add Unit
          </Button>
        </div>
        {CP.units.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm py-14 text-center">
            <House className="w-10 h-10 text-zinc-200 dark:text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500 dark:text-zinc-400 font-medium">No units added yet</p>
            <Button size="sm" className="mt-4" onClick={() => j(true)}>
              <Plus className="w-4 h-4" />
              Add First Unit
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CP.units.map((e) => (
              <M key={e.id} unit={e} />
            ))}
          </div>
        )}
      </div>
      <CW open={v} onOpenChange={j} propertyId={id} onSuccess={C} />
      <ConfirmDialog
        open={y.open}
        description={y.message}
        onConfirm={() => {
          H((e) => ({ ...e, open: false }));
          y.onConfirm();
        }}
        onCancel={() => H((e) => ({ ...e, open: false }))}
      />
    </div>
  );
}
