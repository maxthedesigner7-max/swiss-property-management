"use client";
// Reconstructed from the production build (module 895695).
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleNotch, Image, Plus, UploadSimple, X } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
const b = z.object({
  name: z.string().min(1, "Name is required"),
  street: z.string().min(1, "Street is required"),
  city: z.string().min(1, "City is required"),
  emirate: z.string().min(1, "Emirate is required"),
  zip: z.string().min(1, "ZIP is required"),
  country: z.string().min(1),
  type: z.enum([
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
  ]),
  brand: z.enum(["SWISS_PROPERTIES", "SWISS_HOMES"]),
  description: z.string().optional(),
  images: z.array(z.string()),
});
const v = ["Ajman", "Dubai", "Sharjah", "Abu Dhabi", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"];
const j = [
  { value: "APARTMENT", label: "Apartment" },
  { value: "VILLA", label: "Villa" },
  { value: "TOWNHOUSE", label: "Townhouse" },
  { value: "STUDIO", label: "Studio" },
  { value: "PENTHOUSE", label: "Penthouse" },
  { value: "DUPLEX", label: "Duplex" },
  { value: "LOFT", label: "Loft" },
  { value: "HOTEL_APARTMENT", label: "Hotel Apartment" },
  { value: "OFFICE", label: "Office" },
  { value: "RETAIL", label: "Retail" },
  { value: "WAREHOUSE", label: "Warehouse" },
  { value: "MIXED_USE", label: "Mixed Use" },
  { value: "LAND", label: "Land" },
];
const y = [
  {
    name: "Apartment",
    url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Villa",
    url: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Penthouse",
    url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Townhouse",
    url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Studio",
    url: "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Office",
    url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
  },
];
const E = [
  { value: "SWISS_PROPERTIES", label: "Swiss Properties" },
  { value: "SWISS_HOMES", label: "Swiss Homes" },
];
export function PropertyForm({ property, defaultBrand }) {
  const N = useRouter();
  const A = !!property;
  const [w, V] = useState(property?.images ?? []);
  const [M, S] = useState("");
  const [H, Z] = useState(false);
  const [k, L] = useState(null);
  const _z = async (e) => {
    const a = e.target.files;
    if (!a || a.length === 0) {
      return;
    }
    Z(true);
    L(null);
    const t = [];
    let l = null;
    try {
      for (let e = 0; e < a.length; e++) {
        const r = a[e];
        const n = new FormData();
        n.append("file", r);
        const s = new AbortController();
        const i = setTimeout(() => s.abort(), 45e3);
        try {
          const e = await fetch("/api/upload", { method: "POST", body: n, signal: s.signal });
          if (e.ok) {
            const a = await e.json();
            if (a.url) {
              V((e) => [...e, a.url]);
            }
          } else {
            const a = await e.json().catch(() => ({}));
            t.push(r.name);
            if (a.error) {
              l = a.error;
            }
          }
        } catch {
          t.push(r.name);
        } finally {
          clearTimeout(i);
        }
      }
      if (t.length > 0) {
        L(
          l ??
            `Could not upload ${t.length} file${t.length > 1 ? "s" : ""}: ${t.join(", ")}. Please try again.`,
        );
      }
    } finally {
      Z(false);
      e.target.value = "";
    }
  };
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(b),
    defaultValues: property
      ? {
          name: property.name,
          street: property.street,
          city: property.city,
          emirate: property.emirate,
          zip: property.zip,
          country: property.country,
          type: property.type,
          brand: property.brand ?? "SWISS_PROPERTIES",
          description: property.description ?? "",
          images: property.images ?? [],
        }
      : {
          country: "United Arab Emirates",
          name: "",
          street: "",
          city: "",
          emirate: "",
          zip: "",
          type: "APARTMENT",
          brand: defaultBrand ?? "SWISS_PROPERTIES",
          images: [],
        },
  });
  useEffect(() => {
    setValue("images", w);
  }, [w, setValue]);
  const I = () => {
    if (M) {
      if (!w.includes(M)) {
        V((e) => [...e, M]);
      }
      S("");
    }
  };
  const O = async (a) => {
    const t = A ? `/api/properties/${property.id}` : "/api/properties";
    const l = await fetch(t, {
      method: A ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(a),
    });
    if (l.ok) {
      const e = await l.json();
      N.push(`/properties/${e.id}`);
      N.refresh();
    }
  };
  return (
    <div className="flex-1 p-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>{A ? "Edit Property" : "New Property"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(O)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Property Name *</Label>
              <Input id="name" placeholder="e.g. Al Hamidiya Residences" {...register("name")} />
              {errors.name && (
                <p className="text-xs text-red-500 dark:text-red-400">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Type *</Label>
              <Select defaultValue={property?.type} onValueChange={(e) => setValue("type", e)}>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {j.map((e) => (
                    <SelectItem key={e.value} value={e.value}>
                      {e.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.type && (
                <p className="text-xs text-red-500 dark:text-red-400">{errors.type.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="brand">Workspace *</Label>
              <Select
                defaultValue={property ? property.brand : (defaultBrand ?? "SWISS_PROPERTIES")}
                onValueChange={(e) => setValue("brand", e)}
              >
                <SelectTrigger id="brand">
                  <SelectValue placeholder="Select workspace" />
                </SelectTrigger>
                <SelectContent>
                  {E.map((e) => (
                    <SelectItem key={e.value} value={e.value}>
                      {e.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.brand && (
                <p className="text-xs text-red-500 dark:text-red-400">{errors.brand.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="street">Street Address *</Label>
              <Input
                id="street"
                placeholder="e.g. Al Hamidiya 1, Street 5"
                {...register("street")}
              />
              {errors.street && (
                <p className="text-xs text-red-500 dark:text-red-400">{errors.street.message}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="zip">ZIP *</Label>
                <Input id="zip" placeholder="00000" {...register("zip")} />
                {errors.zip && (
                  <p className="text-xs text-red-500 dark:text-red-400">{errors.zip.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input id="city" placeholder="Ajman" {...register("city")} />
                {errors.city && (
                  <p className="text-xs text-red-500 dark:text-red-400">{errors.city.message}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Emirate *</Label>
                <Select
                  defaultValue={property?.emirate}
                  onValueChange={(e) => setValue("emirate", e)}
                >
                  <SelectTrigger aria-label="Emirate">
                    <SelectValue placeholder="Select emirate" />
                  </SelectTrigger>
                  <SelectContent>
                    {v.map((e) => (
                      <SelectItem key={e} value={e}>
                        {e}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.emirate && (
                  <p className="text-xs text-red-500 dark:text-red-400">{errors.emirate.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input id="country" {...register("country")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Optional notes about this property..."
                {...register("description")}
              />
            </div>
            <div className="space-y-3 pt-2">
              <Label className="text-sm font-semibold flex items-center gap-1.5">
                <Image className="w-4 h-4 text-brand-500" aria-hidden="true" />
                {" Property Pictures"}
              </Label>
              {w.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 border dark:border-zinc-800 rounded-lg p-3 bg-zinc-50/50 dark:bg-zinc-900">
                  {w.map((e, t) => (
                    <div
                      key={t}
                      className="relative group aspect-[4/3] rounded-md overflow-hidden border dark:border-zinc-800 bg-white dark:bg-zinc-950"
                    >
                      <img
                        src={e}
                        alt={`Property thumbnail ${t + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button aria-label="Remove photo"
                        type="button"
                        onClick={() => {
                          V((a) => a.filter((a) => a !== e));
                        }}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition-colors shadow-sm"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-lg p-6 bg-zinc-50/50 dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-center relative group">
                <input
                  type="file"
                  id="file-upload"
                  aria-label="Upload property photos"
                  accept="image/*"
                  multiple={true}
                  disabled={H}
                  onChange={_z}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                />
                <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                  {H ? (
                    <>
                      <CircleNotch className="w-8 h-8 text-brand-500 animate-spin" />
                      <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                        Uploading pictures...
                      </p>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500">
                        Please wait while files are processed
                      </p>
                    </>
                  ) : (
                    <>
                      <UploadSimple className="w-8 h-8 text-zinc-400 group-hover:text-brand-500 transition-colors" />
                      <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                        {"Drag & drop or "}
                        <span className="font-semibold text-brand-ink">browse</span>
                      </p>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500">
                        Supports PNG, JPG, JPEG, WEBP (multiple allowed)
                      </p>
                    </>
                  )}
                </div>
              </div>
              {k && (
                <div className="flex items-start gap-2 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-3 py-2 text-sm text-red-700 dark:text-red-400">
                  <span className="flex-1">{k}</span>
                  <button
                    type="button"
                    onClick={() => L(null)}
                    className="text-red-400 hover:text-red-600 shrink-0"
                    aria-label="Dismiss error"
                  >
                    ✕
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <Input
                  placeholder="Paste picture URL here..."
                  value={M}
                  onChange={(e) => S(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      I();
                    }
                  }}
                  className="flex-1"
                />
                <Button type="button" variant="secondary" onClick={I}>
                  <Plus className="w-4 h-4 mr-1" />
                  {" Add"}
                </Button>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Or choose from preset luxury UAE real estate pictures:
                </p>
                <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
                  {y.map((e, t) => {
                    const l = w.includes(e.url);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          var a;
                          a = e.url;
                          return void (w.includes(a)
                            ? V((e) => e.filter((e) => e !== a))
                            : V((e) => [...e, a]));
                        }}
                        className={`flex-shrink-0 relative w-20 rounded-md overflow-hidden border-2 transition-all ${l ? "border-brand-500 ring-2 ring-brand-500/20" : "border-transparent hover:opacity-85"}`}
                      >
                        <img src={e.url} alt={e.name} className="w-20 h-14 object-cover" />
                        <div className="absolute inset-x-0 bottom-0 bg-black/60 text-[10px] text-white py-0.5 text-center truncate">
                          {e.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <CircleNotch className="w-4 h-4 animate-spin" />
                    {" Saving..."}
                  </>
                ) : A ? (
                  "Save Changes"
                ) : (
                  "Create Property"
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => N.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
