"use client";
// Reconstructed from the production build (module 482853).
import {
  ArrowCounterClockwise,
  Bell,
  Buildings,
  CaretDown,
  CaretLeft,
  CaretRight,
  Chat,
  CheckCircle,
  ClipboardText,
  Clock,
  CreditCard,
  DeviceMobile,
  DoorOpen,
  DownloadSimple,
  Eye,
  EyeSlash,
  FileText,
  FolderOpen,
  Lock,
  Moon,
  PaperPlaneTilt,
  ShareNetwork,
  SignOut,
  Star,
  Sun,
  Timer,
  Translate,
  User,
  Warning,
  Wrench,
  X,
  XCircle,
} from "@phosphor-icons/react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
function W() {
  const [e, r] = useState(null);
  const [s, l] = useState(false);
  const [n, i] = useState(true);
  const [d, o] = useState(false);
  useEffect(() => {
    i(
      window.matchMedia("(display-mode: standalone)").matches ||
        true === window.navigator.standalone,
    );
    l(/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream);
    const e = (e) => {
      e.preventDefault();
      r(e);
    };
    window.addEventListener("beforeinstallprompt", e);
    return () => window.removeEventListener("beforeinstallprompt", e);
  }, []);
  if (n || d || (!e && !s)) {
    return null;
  }
  async function c() {
    if (e) {
      await e.prompt();
      if ((await e.userChoice).outcome === "accepted") {
        o(true);
      }
      r(null);
    }
  }
  return (
    <div className="mx-4 mb-4 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 items-start shadow-sm">
      <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
        <DeviceMobile className="w-5 h-5 text-amber-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 text-sm">Add to House Screen</p>
        {s ? (
          <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
            {"Tap "}
            <ShareNetwork className="inline w-3.5 h-3.5 text-blue-500 mx-0.5" />
            {" then"} <span className="font-medium">"Add to House Screen"</span>
            {" to install this app."}
          </p>
        ) : (
          <p className="text-xs text-gray-600 mt-0.5">
            Install for quick access, offline payments history, and push notifications.
          </p>
        )}
        {e && (
          <button
            onClick={c}
            className="mt-2 text-xs font-semibold text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            Install App
          </button>
        )}
      </div>
      <button aria-label="Dismiss"
        onClick={() => o(true)}
        className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
const K = "push_banner_dismissed";
function CX() {
  const [e, r] = useState("default");
  const [s, l] = useState(false);
  const [n, i] = useState(false);
  const [d, o] = useState(false);
  const [c, setPushSupported] = useState(false);
  // Browser-only state is read after mount: the page is first rendered on the server, where
  // window, navigator and localStorage don't exist (reading them there broke the render).
  useEffect(() => {
    if ("Notification" in window) {
      r(Notification.permission);
    }
    setPushSupported("serviceWorker" in navigator && "PushManager" in window);
    try {
      o(localStorage.getItem(K) === "1");
    } catch {}
  }, []);
  function m() {
    try {
      localStorage.setItem(K, "1");
    } catch {}
    o(true);
  }
  async function x() {
    i(true);
    try {
      const e = await navigator.serviceWorker.ready;
      const t = (
        await e.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: (function (e) {
            const t = "=".repeat((4 - (e.length % 4)) % 4);
            const a = (e + t).replace(/-/g, "+").replace(/_/g, "/");
            const r = window.atob(a);
            const s = new Uint8Array(r.length);
            for (let e = 0; e < r.length; ++e) {
              s[e] = r.charCodeAt(e);
            }
            return s.buffer;
          })(
            "BEQVgoUwoKIcIU5GRUjf7FO1rb1YuGht24wzPy9gh-QhWbxRjLp6iqFA_byYHwhmjlMXP6JzBaFRTnvECWUeQA0",
          ),
        })
      ).toJSON();
      await fetch("/api/portal/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(t),
      });
      l(true);
      r("granted");
    } catch {
      r(Notification.permission);
    } finally {
      i(false);
    }
  }
  async function u() {
    i(true);
    try {
      const e = await navigator.serviceWorker.ready;
      const t = await e.pushManager.getSubscription();
      if (t) {
        await fetch("/api/portal/push", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: t.endpoint }),
        });
        await t.unsubscribe();
      }
      l(false);
    } finally {
      i(false);
    }
  }
  useEffect(() => {
    if (c && !d) {
      navigator.serviceWorker.ready.then((e) =>
        e.pushManager.getSubscription().then((e) => l(!!e)),
      );
    }
  }, [c, d]);
  return !c || e === "denied" || d ? null : s ? (
    <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg">
      <Bell className="w-4 h-4 text-green-600 flex-shrink-0" />
      <p className="text-xs text-green-700 flex-1">
        Push notifications enabled — you'll be notified before rent is due.
      </p>
      <button
        onClick={u}
        disabled={n}
        className="text-xs text-green-600 hover:text-green-800 font-medium underline"
      >
        {n ? "..." : "Turn off"}
      </button>
      <button aria-label="Dismiss" onClick={m} className="text-green-400 hover:text-green-700 flex-shrink-0 ml-1">
        <X className="w-4 h-4" />
      </button>
    </div>
  ) : (
    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex gap-3 items-start shadow-lg">
      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
        <Bell className="w-5 h-5 text-blue-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 text-sm">Stay on top of payments</p>
        <p className="text-xs text-gray-600 mt-0.5">
          Get notified 3 days before rent is due and when your maintenance request is updated.
        </p>
        <button
          onClick={x}
          disabled={n}
          className="mt-2 text-xs font-semibold text-blue-700 bg-blue-100 hover:bg-blue-200 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60"
        >
          {n ? "Enabling..." : "Enable Notifications"}
        </button>
      </div>
      <button aria-label="Dismiss" onClick={m} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
const Q = {
  en: {
    signOut: "Sign Out",
    overview: "Overview",
    payments: "Payments",
    maintenance: "Maintenance",
    documents: "Documents",
    profile: "Profile",
    currentLease: "Current Lease",
    recentPayments: "Recent Payments",
    property: "Property",
    unit: "Unit",
    leaseStart: "Lease Start",
    leaseEnd: "Lease End",
    openEnded: "Open ended",
    monthlyRent: "Monthly Rent",
    deposit: "Deposit",
    paid: "Paid",
    unpaid: "Unpaid",
    due: "Due",
    paidOn: "Paid",
    paymentReceived: "Thank you, your card payment went through. It can take a minute to show as paid.",
    dismiss: "Dismiss",
    nextDue: "Next due",
    nextPaymentDue: "Next Payment Due",
    viewAll: "View all",
    noPayments: "No payments recorded yet.",
    noActiveLease: "No active lease found. Please contact the property manager.",
    paymentHistory: "Payment History",
    totalPayments: "total payments",
    previous: "Previous",
    next: "Next",
    page: "Page",
    of: "of",
    noPaymentsYet: "No payments yet.",
    payOnline: "Pay Online",
    receipt: "Receipt",
    submitNewRequest: "Submit New Request",
    myRequests: "My Requests",
    issueTitle: "Issue Title",
    issueTitlePlaceholder: "e.g. Leaking tap in kitchen",
    category: "Category",
    priority: "Priority",
    description: "Description (optional)",
    descriptionPlaceholder: "Provide more details…",
    submitRequest: "Submit Request",
    submitting: "Submitting…",
    requestSubmitted: "Request submitted successfully.",
    noRequestsYet: "No maintenance requests yet.",
    statusOpen: "Submitted",
    statusInProgress: "In Progress",
    statusResolved: "Resolved",
    statusClosed: "Closed",
    reportedOn: "Reported",
    resolvedOn: "Resolved",
    latestUpdate: "Latest Update",
    myDocuments: "My Documents",
    noDocuments: "No documents available yet.",
    noDocumentsDesc: "Your lease agreements, Ejari certificates, and receipts will appear here.",
    download: "Download",
    documentType: "Type",
    uploadedOn: "Uploaded",
    myProfile: "My Profile",
    fullName: "Full Name",
    email: "Email",
    phoneNumber: "Phone Number",
    phonePlaceholder: "+971 50 123 4567",
    emergencyContact: "Emergency Contact",
    emergencyPlaceholder: "Name and phone number",
    saveChanges: "Save Changes",
    saving: "Saving…",
    profileSaved: "Profile updated successfully.",
    overdueWarning: (e, t) =>
      `⚠ You have ${e} overdue payment${e !== 1 ? "s" : ""} totalling ${t}. Please settle immediately.`,
    installBannerIos: "To install this app: tap the",
    installBannerIos2: "Share button, then «Add to Home Screen».",
    installApp: "Install App",
    notificationsEnabled: "Push notifications enabled.",
    turnOff: "Turn off",
    enableNotifications: "Enable push notifications to stay updated on rent and maintenance.",
    enable: "Enable",
  },
  ar: {
    signOut: "تسجيل الخروج",
    overview: "نظرة عامة",
    payments: "المدفوعات",
    maintenance: "الصيانة",
    documents: "الوثائق",
    profile: "الملف الشخصي",
    currentLease: "عقد الإيجار الحالي",
    recentPayments: "المدفوعات الأخيرة",
    property: "العقار",
    unit: "الوحدة",
    leaseStart: "بداية العقد",
    leaseEnd: "نهاية العقد",
    openEnded: "مفتوح المدة",
    monthlyRent: "الإيجار الشهري",
    deposit: "التأمين",
    paid: "مدفوع",
    unpaid: "غير مدفوع",
    due: "تاريخ الاستحقاق",
    paidOn: "تاريخ الدفع",
    paymentReceived: "شكراً لك، تمت عملية الدفع بالبطاقة بنجاح. قد يستغرق ظهورها كمدفوعة دقيقة واحدة.",
    dismiss: "إغلاق",
    nextDue: "الاستحقاق القادم",
    nextPaymentDue: "الدفعة القادمة",
    viewAll: "عرض الكل",
    noPayments: "لا توجد مدفوعات مسجلة بعد.",
    noActiveLease: "لم يتم العثور على عقد إيجار نشط. يرجى التواصل مع مدير العقار.",
    paymentHistory: "سجل المدفوعات",
    totalPayments: "إجمالي المدفوعات",
    previous: "السابق",
    next: "التالي",
    page: "صفحة",
    of: "من",
    noPaymentsYet: "لا توجد مدفوعات بعد.",
    payOnline: "الدفع الإلكتروني",
    receipt: "إيصال",
    submitNewRequest: "تقديم طلب جديد",
    myRequests: "طلباتي",
    issueTitle: "عنوان المشكلة",
    issueTitlePlaceholder: "مثال: تسرب صنبور في المطبخ",
    category: "الفئة",
    priority: "الأولوية",
    description: "الوصف (اختياري)",
    descriptionPlaceholder: "قدّم مزيداً من التفاصيل…",
    submitRequest: "إرسال الطلب",
    submitting: "جارٍ الإرسال…",
    requestSubmitted: "تم تقديم الطلب بنجاح.",
    noRequestsYet: "لا توجد طلبات صيانة بعد.",
    statusOpen: "مُقدَّم",
    statusInProgress: "قيد التنفيذ",
    statusResolved: "تم الحل",
    statusClosed: "مغلق",
    reportedOn: "تاريخ التقديم",
    resolvedOn: "تاريخ الحل",
    latestUpdate: "آخر تحديث",
    myDocuments: "وثائقي",
    noDocuments: "لا توجد وثائق متاحة بعد.",
    noDocumentsDesc: "ستظهر هنا عقود الإيجار وشهادات إيجاري والإيصالات.",
    download: "تحميل",
    documentType: "النوع",
    uploadedOn: "تاريخ الرفع",
    myProfile: "ملفي الشخصي",
    fullName: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phoneNumber: "رقم الهاتف",
    phonePlaceholder: "+971 50 123 4567",
    emergencyContact: "جهة الاتصال في حالات الطوارئ",
    emergencyPlaceholder: "الاسم ورقم الهاتف",
    saveChanges: "حفظ التغييرات",
    saving: "جارٍ الحفظ…",
    profileSaved: "تم تحديث الملف الشخصي بنجاح.",
    overdueWarning: (e, t) => `⚠ لديك ${e} دفعة متأخرة بإجمالي ${t}. يرجى التسوية فوراً.`,
    installBannerIos: "لتثبيت التطبيق: انقر على",
    installBannerIos2: "زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».",
    installApp: "تثبيت التطبيق",
    notificationsEnabled: "تم تفعيل الإشعارات الفورية.",
    turnOff: "إيقاف",
    enableNotifications: "فعّل الإشعارات لتبقى على اطلاع بالإيجار والصيانة.",
    enable: "تفعيل",
  },
};
const ee = createContext({ locale: "en", dir: "ltr", t: (e) => e, toggle: () => {} });
function CEt({ children }) {
  const [r, s] = useState("en");
  useEffect(() => {
    const e = localStorage.getItem("portal_locale");
    if (e === "ar" || e === "en") {
      s(e);
    }
  }, []);
  const l = useCallback(() => {
    s((e) => {
      const t = e === "en" ? "ar" : "en";
      localStorage.setItem("portal_locale", t);
      return t;
    });
  }, []);
  const n = useCallback(
    (e, ...t) => {
      const a = Q[r][e];
      return typeof a == "function" ? a(...t) : a;
    },
    [r],
  );
  return (
    <ee.Provider value={{ locale: r, dir: r === "ar" ? "rtl" : "ltr", t: n, toggle: l }}>
      {children}
    </ee.Provider>
  );
}
function ea() {
  return useContext(ee);
}
function er(e) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 2,
  }).format(Number(e));
}
function es(e) {
  return format(new Date(e), "dd MMM yyyy");
}
const el = {
  PAID: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  OVERDUE: "bg-red-100 text-red-700",
  PARTIAL: "bg-blue-100 text-blue-700",
};
const en = {
  OPEN: "bg-yellow-100 text-yellow-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  RESOLVED: "bg-green-100 text-green-700",
  CLOSED: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
};
const ei = {
  LOW: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
  MEDIUM: "bg-yellow-100 text-yellow-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
};
const ed = {
  LEASE_AGREEMENT: "Lease Agreement",
  EJARI: "Ejari / Tasdeeq",
  RECEIPT: "Receipt",
  INSPECTION: "Inspection",
  ID: "ID Document",
  OTHER: "Document",
};
const eo = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function CEc({ label, className }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}
function CEm({ lease }) {
  const [r] = useState(() => Date.now());
  if (!lease.endDate) {
    return null;
  }
  const s = Math.ceil((new Date(lease.endDate).getTime() - r) / 864e5);
  if (s > 90) {
    return null;
  }
  const l = s <= 0;
  const n = !l && s <= 30;
  const i = l || n ? "text-red-700" : "text-amber-700";
  const d = l ? "Your lease has expired" : `Lease expires in ${s} day${s !== 1 ? "s" : ""}`;
  return (
    <div
      className={`flex items-center gap-3 border rounded-xl p-4 ${l || n ? "bg-red-50 border-red-200" : "bg-amber-50 border-amber-200"}`}
    >
      <Timer className={`w-5 h-5 flex-shrink-0 ${i}`} />
      <div className="flex-1">
        <p className={`text-sm font-semibold ${i}`}>{d}</p>
        <p className={`text-xs mt-0.5 ${l || n ? "text-red-500" : "text-amber-500"}`}>
          {"Ends "}
          {es(lease.endDate)}
        </p>
      </div>
    </div>
  );
}
function CEx({ onSwitchTab, hasOverdue, hasPending }) {
  const s = [
    {
      label: hasOverdue ? "Pay Now" : hasPending ? "Pay Rent" : "Payments",
      sub: hasOverdue ? "Overdue!" : hasPending ? "Payment pending" : "All up to date",
      icon: CreditCard,
      iconColor: hasOverdue ? "text-red-500" : "text-amber-500",
      iconBg: hasOverdue ? "bg-red-100 dark:bg-red-900/40" : "bg-amber-100 dark:bg-amber-900/40",
      accent: hasOverdue
        ? "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/40"
        : "border-stone-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-amber-50 dark:hover:bg-amber-950/20 hover:border-amber-200",
      subColor: hasOverdue ? "text-red-400" : "text-gray-400 dark:text-gray-500",
      tab: "payments",
    },
    {
      label: "Report Issue",
      sub: "Submit maintenance",
      icon: Wrench,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-100 dark:bg-blue-900/40",
      accent:
        "border-stone-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:border-blue-200",
      subColor: "text-gray-400 dark:text-gray-500",
      tab: "maintenance",
    },
    {
      label: "Documents",
      sub: "View your files",
      icon: FolderOpen,
      iconColor: "text-purple-500",
      iconBg: "bg-purple-100 dark:bg-purple-900/40",
      accent:
        "border-stone-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-purple-50 dark:hover:bg-purple-950/20 hover:border-purple-200",
      subColor: "text-gray-400 dark:text-gray-500",
      tab: "documents",
    },
    {
      label: "My Profile",
      sub: "Renewal & contacts",
      icon: User,
      iconColor: "text-green-500",
      iconBg: "bg-green-100 dark:bg-green-900/40",
      accent:
        "border-stone-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-green-50 dark:hover:bg-green-950/20 hover:border-green-200",
      subColor: "text-gray-400 dark:text-gray-500",
      tab: "profile",
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {s.map(({ label, sub, icon: Icon, iconColor, iconBg, accent, subColor, tab }) => (
        <button
          key={tab}
          onClick={() => onSwitchTab(tab)}
          className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all shadow-sm hover:shadow-md ${accent}`}
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}
          >
            <Icon className={`w-4.5 h-4.5 ${iconColor}`} weight="duotone" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-800 dark:text-gray-100 truncate">
              {label}
            </p>
            <p className={`text-[10px] truncate mt-0.5 ${subColor}`}>{sub}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
function CEu({ lease }) {
  const { t } = ea();
  const [s] = useState(() => Date.now());
  const l =
    lease.payments
      .filter((e) => e.status === "PENDING" || e.status === "OVERDUE")
      .sort((e, t) => new Date(e.dueDate).getTime() - new Date(t.dueDate).getTime())[0] ?? null;
  if (!l) {
    return (
      <div className="flex items-center gap-3 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 rounded-xl p-4">
        <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center flex-shrink-0">
          <CheckCircle className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-green-800 dark:text-green-300">
            All payments up to date
          </p>
          <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">
            No outstanding balance
          </p>
        </div>
      </div>
    );
  }
  const n = Math.ceil((new Date(l.dueDate).getTime() - s) / 864e5);
  const i = l.status === "OVERDUE" || n < 0;
  const d = i
    ? {
        bg: "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-800",
        icon: "bg-red-100 dark:bg-red-900",
        iconColor: "text-red-600",
        Icon: Warning,
        label: `Overdue by ${Math.abs(n)} day${Math.abs(n) !== 1 ? "s" : ""}`,
        textColor: "text-red-800 dark:text-red-300",
        subColor: "text-red-500",
      }
    : !i && n <= 7
      ? {
          bg: "bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800",
          icon: "bg-amber-100 dark:bg-amber-900",
          iconColor: "text-amber-600",
          Icon: Timer,
          label: `Due in ${n} day${n !== 1 ? "s" : ""}`,
          textColor: "text-amber-800 dark:text-amber-300",
          subColor: "text-amber-500",
        }
      : {
          bg: "bg-green-50 border-green-200 dark:bg-green-950/40 dark:border-green-800",
          icon: "bg-green-100 dark:bg-green-900",
          iconColor: "text-green-600",
          Icon: Timer,
          label: `Due in ${n} days`,
          textColor: "text-green-800 dark:text-green-300",
          subColor: "text-green-500",
        };
  return (
    <div className={`flex items-center justify-between gap-4 border rounded-xl p-4 ${d.bg}`}>
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${d.icon}`}
        >
          <d.Icon className={`w-5 h-5 ${d.iconColor}`} />
        </div>
        <div className="min-w-0">
          <p className={`text-sm font-semibold ${d.textColor}`}>{t("nextPaymentDue")}</p>
          <p className={`text-xs mt-0.5 ${d.subColor}`}>
            {d.label}
            {" · "}
            {es(l.dueDate)}
          </p>
        </div>
      </div>
      <p className={`text-xl font-bold flex-shrink-0 ${d.textColor}`}>{er(l.amount)}</p>
    </div>
  );
}
function CEg({ tenant, lease }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 via-amber-500 to-amber-600 p-5 text-white shadow-md">
      <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
      <div className="absolute -right-2 -bottom-8 w-20 h-20 rounded-full bg-white/10" />
      <div className="relative">
        <p className="text-xs font-medium text-amber-100 uppercase tracking-widest mb-1">
          Welcome back
        </p>
        <h2 className="text-xl font-bold leading-tight">
          {tenant.firstName} {tenant.lastName}
        </h2>
        <div className="mt-3 flex items-center gap-2 text-amber-100 text-xs">
          <Buildings className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">
            {lease.unit.property.name}
            {" · Unit "}
            {lease.unit.unitNumber}
            {lease.unit.floor !== null ? `, Floor ${lease.unit.floor}` : ""}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-amber-100 text-xs">
          <CreditCard className="w-3.5 h-3.5 flex-shrink-0" />
          <span>
            {er(lease.rentAmount)}
            {" / month"}
          </span>
        </div>
      </div>
    </div>
  );
}
function CEh({ tenant, lease, onSwitchTab }) {
  const { t } = ea();
  const l = lease.payments.filter((e) => e.status === "OVERDUE");
  const d = lease.payments.filter((e) => e.status === "PENDING");
  const o = lease.payments
    .filter((e) => e.status === "PAID")
    .sort(
      (e, t) =>
        new Date(t.paidDate ?? t.dueDate).getTime() - new Date(e.paidDate ?? e.dueDate).getTime(),
    )
    .slice(0, 3);
  return (
    <div className="space-y-4">
      <CEg tenant={tenant} lease={lease} />
      {l.length === 0 && <CEm lease={lease} />}
      <CEu lease={lease} />
      <CEx onSwitchTab={onSwitchTab} hasOverdue={l.length > 0} hasPending={d.length > 0} />
      <div className="rounded-2xl border border-stone-100 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-stone-100 dark:border-gray-800">
          <Buildings className="w-4 h-4 text-amber-600" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {t("currentLease")}
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-4 text-sm">
          {[
            { label: t("property"), value: lease.unit.property.name },
            { label: "Emirate", value: lease.unit.property.emirate },
            { label: t("leaseStart"), value: es(lease.startDate) },
            { label: t("leaseEnd"), value: lease.endDate ? es(lease.endDate) : t("openEnded") },
            {
              label: t("monthlyRent"),
              value: (
                <span className="font-semibold text-amber-700 dark:text-amber-400">
                  {er(lease.rentAmount)}
                </span>
              ),
            },
            {
              label: t("deposit"),
              value: lease.depositAmount
                ? `${er(lease.depositAmount)} \xb7 ${lease.depositPaid ? t("paid") : t("unpaid")}`
                : "—",
            },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-0.5">
                {label}
              </p>
              <p className="font-medium text-gray-800 dark:text-gray-100">{value}</p>
            </div>
          ))}
        </div>
      </div>
      {o.length > 0 && (
        <div className="rounded-2xl border border-stone-100 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {t("recentPayments")}
              </h3>
            </div>
            <button
              onClick={() => onSwitchTab("payments")}
              className="text-xs text-amber-600 hover:underline font-medium"
            >
              {t("viewAll")}
            </button>
          </div>
          <div className="divide-y divide-stone-50 dark:divide-gray-800">
            {o.map((e) => (
              <div key={e.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-gray-800 dark:text-gray-100 text-xs">
                    {es(e.dueDate)}
                  </p>
                  {e.paidDate && (
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {t("paidOn")}
                      {": "}
                      {es(e.paidDate)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="font-semibold text-gray-900 dark:text-gray-100 text-xs">
                    {er(e.amount)}
                  </span>
                  <CEc label={e.status} className={el[e.status] ?? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"} />
                  {e.receiptNumber && (
                    <a
                      href={`/api/portal/receipts/${e.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-medium"
                    >
                      <DownloadSimple className="w-3 h-3" /> {t("receipt")}
                    </a>
                  )}
                  {e.taxInvoice && (
                    <a
                      href={`/api/portal/tax-invoices/${e.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-medium"
                    >
                      <DownloadSimple className="w-3 h-3" /> Tax invoice
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {o.length === 0 && lease.payments.length === 0 && (
        <div className="rounded-2xl border border-stone-100 dark:border-gray-800 bg-white dark:bg-gray-900 py-10 text-center">
          <CreditCard className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500">{t("noPayments")}</p>
        </div>
      )}
    </div>
  );
}
function CEp({ payments }) {
  const a = new Date().getFullYear();
  const r = payments
    .filter((e) => e.status === "PAID" && e.paidDate && new Date(e.paidDate).getFullYear() === a)
    .reduce((e, t) => e + Number(t.amount), 0);
  const s = payments
    .filter((e) => e.status === "PENDING" || e.status === "OVERDUE")
    .reduce((e, t) => e + Number(t.amount), 0);
  const l =
    payments
      .filter((e) => e.status === "PENDING" || e.status === "OVERDUE")
      .sort((e, t) => new Date(e.dueDate).getTime() - new Date(t.dueDate).getTime())[0] ?? null;
  return (
    <div className="grid grid-cols-3 gap-2 mb-4">
      <div className="bg-green-50 dark:bg-green-950/40 border border-green-100 dark:border-green-800 rounded-xl p-3 text-center">
        <p className="text-[10px] text-green-600 dark:text-green-400 font-medium">
          {"Paid "}
          {a}
        </p>
        <p className="text-sm font-bold text-green-800 dark:text-green-300 truncate">{er(r)}</p>
      </div>
      <div
        className={`border rounded-xl p-3 text-center ${s > 0 ? "bg-red-50 dark:bg-red-950/40 border-red-100 dark:border-red-800" : "bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700"}`}
      >
        <p
          className={`text-[10px] font-medium ${s > 0 ? "text-red-600 dark:text-red-400" : "text-gray-500"}`}
        >
          Outstanding
        </p>
        <p
          className={`text-sm font-bold truncate ${s > 0 ? "text-red-800 dark:text-red-300" : "text-gray-400"}`}
        >
          {er(s)}
        </p>
      </div>
      <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-800 rounded-xl p-3 text-center">
        <p className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">Next Due</p>
        <p className="text-sm font-bold text-amber-800 dark:text-amber-300 truncate">
          {l ? es(l.dueDate) : "—"}
        </p>
      </div>
    </div>
  );
}
function CEb({ payments }) {
  const a = new Date().getFullYear();
  const r = Array.from({ length: 12 }, (t, r) => {
    const s = r + 1;
    const l = payments.filter((e) => {
      const t = new Date(e.dueDate);
      return t.getFullYear() === a && t.getMonth() + 1 === s;
    });
    return { month: s, status: l[0]?.status ?? null, payment: l[0] ?? null };
  });
  const s = new Date();
  return (
    <div className="mt-4 pt-4 border-t">
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3">
        {a}
        {" Payment Calendar"}
      </p>
      <div className="grid grid-cols-6 gap-1.5">
        {r.map(({ month, status }) => {
          const l = month > s.getMonth() + 1 && a >= s.getFullYear();
          return (
            <div
              key={month}
              className={`rounded-lg py-2 text-center text-xs font-semibold ${status === "PAID" ? "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300" : status === "OVERDUE" ? "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300" : status === "PENDING" ? "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300" : l ? "bg-gray-50 dark:bg-gray-800/50 text-gray-400 dark:text-gray-500" : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300"}`}
            >
              {eo[month - 1]}
            </div>
          );
        })}
      </div>
      <div className="flex gap-3 mt-2 text-[10px] text-gray-400 flex-wrap">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
          Paid
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
          Pending
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
          Overdue
        </span>
      </div>
    </div>
  );
}
async function ey(e) {
  const t = await fetch("/api/portal/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentId: e }),
  });
  const a = await t.json();
  if (a.url) {
    window.location.href = a.url;
  }
}
function CEf({ leasePayments }) {
  const { t } = ea();
  const [s, l] = useState([]);
  const [n, d] = useState(0);
  const [o, c] = useState(1);
  const [g, h] = useState(true);
  const [CP, b] = useState(null);
  const [y, f] = useState("all");
  const [j, N] = useState(false);
  useEffect(() => {
    !(async function () {
      h(true);
      try {
        const e = await fetch(`/api/portal/payments?page=${o}`);
        const t = await e.json();
        l(t.payments ?? []);
        d(t.total ?? 0);
      } catch {
      } finally {
        h(false);
      }
    })();
  }, [o]);
  const v = Math.ceil(n / 20);
  const w =
    y === "all"
      ? s
      : s.filter((e) =>
          y === "paid"
            ? e.status === "PAID"
            : y === "pending"
              ? e.status === "PENDING" || e.status === "PARTIAL"
              : y !== "overdue" || e.status === "OVERDUE",
        );
  const k = async () => {
    N(true);
    try {
      const e = await fetch("/api/portal/payments/download");
      if (!e.ok) {
        return void alert("No paid receipts to download yet.");
      }
      const t = await e.blob();
      const a = e.headers.get("Content-Disposition") ?? "";
      const r = a.match(/filename="?([^"]+)"?/)?.[1] ?? "receipts.txt";
      const s = URL.createObjectURL(t);
      const l = document.createElement("a");
      l.href = s;
      l.download = r;
      l.click();
      URL.revokeObjectURL(s);
    } catch {
      alert("Download failed. Please try again.");
    } finally {
      N(false);
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center justify-between flex-wrap gap-2">
          <span className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-amber-600" />
            {t("paymentHistory")}
          </span>
          <button
            onClick={k}
            disabled={j}
            className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-medium border border-amber-200 rounded-lg px-2.5 py-1 hover:bg-amber-50 transition-colors disabled:opacity-50"
          >
            <DownloadSimple className="w-3 h-3" />
            {j ? "Preparing…" : "Download All"}
          </button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CEp payments={leasePayments} />
        <div className="flex gap-1 mb-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          {[
            { key: "all", label: "All" },
            { key: "pending", label: "Pending" },
            { key: "paid", label: "Paid" },
            { key: "overdue", label: "Overdue" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => {
                f(key);
                c(1);
              }}
              className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-colors ${y === key ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {g ? (
          <div className="space-y-2">
            {[undefined, undefined, undefined, undefined, undefined].map((e, a) => (
              <div key={a} className="h-12 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : w.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">{t("noPaymentsYet")}</p>
        ) : (
          <>
            <div className="space-y-1">
              {w.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between py-2.5 border-b last:border-0 text-sm"
                >
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {t("due")}
                      {": "}
                      {es(e.dueDate)}
                    </p>
                    {e.paidDate && (
                      <p className="text-xs text-gray-500">
                        {t("paidOn")}
                        {": "}
                        {es(e.paidDate)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {er(e.amount)}
                    </span>
                    <CEc label={e.status} className={el[e.status] ?? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"} />
                    {e.status === "PAID" && e.receiptNumber && (
                      <a
                        href={`/api/portal/receipts/${e.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-medium"
                      >
                        <DownloadSimple className="w-3 h-3" /> {t("receipt")}
                      </a>
                    )}
                    {e.taxInvoice && (
                      <a
                        href={`/api/portal/tax-invoices/${e.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-medium"
                      >
                        <DownloadSimple className="w-3 h-3" /> Tax invoice
                      </a>
                    )}
                    {(e.status === "PENDING" || e.status === "OVERDUE") && (
                      <button
                        onClick={async () => {
                          b(e.id);
                          await ey(e.id);
                          b(null);
                        }}
                        disabled={CP === e.id}
                        className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 font-medium disabled:opacity-60"
                      >
                        {CP === e.id ? "..." : t("payOnline")}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {v > 1 && (
              <div className="flex items-center justify-between mt-4 pt-3 border-t text-sm">
                <button
                  onClick={() => c((e) => e - 1)}
                  disabled={o === 1}
                  className="flex items-center gap-1 text-gray-500 hover:text-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <CaretLeft className="w-4 h-4" /> {t("previous")}
                </button>
                <span className="text-gray-400">
                  {t("page")} {o} {t("of")} {v}
                </span>
                <button
                  onClick={() => c((e) => e + 1)}
                  disabled={o === v}
                  className="flex items-center gap-1 text-gray-500 hover:text-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {t("next")} <CaretRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
        <CEb payments={leasePayments} />
      </CardContent>
    </Card>
  );
}
function CEj({ requestId }) {
  const [r, s] = useState(0);
  const [l, n] = useState("");
  const [i, d] = useState(false);
  const [o, c] = useState(false);
  const [m, x] = useState(false);
  useEffect(() => {
    fetch(`/api/portal/maintenance/${requestId}/survey`)
      .then((e) => e.json())
      .then((e) => {
        if (e && e.id) {
          x(true);
        }
      })
      .catch(() => {});
  }, [requestId]);
  if (m) {
    return (
      <div className="mt-3 flex items-center gap-2 text-xs text-green-600">
        <CheckCircle className="w-3.5 h-3.5" />
        {" Feedback submitted — thank you!"}
      </div>
    );
  }
  if (o) {
    return (
      <div className="mt-3 flex items-center gap-2 text-xs text-green-600">
        <CheckCircle className="w-3.5 h-3.5" />
        {" Thanks for your feedback!"}
      </div>
    );
  }
  const u = async () => {
    if (r) {
      d(true);
      try {
        if (
          (
            await fetch(`/api/portal/maintenance/${requestId}/survey`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ rating: r, feedback: l || undefined }),
            })
          ).ok
        ) {
          c(true);
        }
      } finally {
        d(false);
      }
    }
  };
  return (
    <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-800 rounded-lg">
      <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
        How was the service? Rate your experience:
      </p>
      <div className="flex gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((e) => (
          <button aria-label={`${e} star${e === 1 ? "" : "s"}`}
            key={e}
            onClick={() => s(e)}
            className={`text-xl transition-colors ${e <= r ? "text-amber-500" : "text-gray-300"}`}
          >
            <Star className="w-5 h-5" fill={e <= r ? "currentColor" : "none"} />
          </button>
        ))}
      </div>
      <Textarea
        placeholder="Optional: any comments about the service?"
        value={l}
        onChange={(e) => n(e.target.value)}
        rows={2}
        className="text-xs mb-2"
      />
      <button
        onClick={u}
        disabled={!r || i}
        className="text-xs bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg disabled:opacity-50 transition-colors"
      >
        {i ? "Submitting…" : "Submit Feedback"}
      </button>
    </div>
  );
}
function CEN({ request }) {
  const { t } = ea();
  const r = [
    { key: "OPEN", label: t("statusOpen"), icon: Clock },
    { key: "IN_PROGRESS", label: t("statusInProgress"), icon: Wrench },
    { key: "RESOLVED", label: t("statusResolved"), icon: CheckCircle },
  ];
  const s = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
  const l = s.indexOf(request.status);
  const n = request.status === "CLOSED";
  return (
    <div className="mt-3 mb-1">
      <div className="flex items-center gap-0">
        {r.map((e, a) => {
          const i = s.indexOf(e.key);
          const d = n || l > i;
          const o = l === i && !n;
          const CC = e.icon;
          return (
            <div key={e.key} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${d ? "bg-green-500 border-green-500 text-white" : o ? "bg-amber-500 border-amber-500 text-white" : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-300"}`}
                >
                  <CC className="w-3.5 h-3.5" />
                </div>
                <span
                  className={`text-[10px] font-medium leading-tight text-center max-w-[56px] ${d || o ? "text-gray-700 dark:text-gray-300" : "text-gray-400 dark:text-gray-500"}`}
                >
                  {e.label}
                </span>
              </div>
              {a < r.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mb-4 mx-1 ${d ? "bg-green-400" : "bg-gray-200 dark:bg-gray-700"}`}
                />
              )}
            </div>
          );
        })}
        {n && (
          <div className="flex flex-col items-center gap-1 ms-1">
            <div className="w-7 h-7 rounded-full flex items-center justify-center border-2 bg-gray-400 border-gray-400 text-white">
              <XCircle className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10px] font-medium text-gray-400">{t("statusClosed")}</span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-0.5 mt-2 text-xs text-gray-400">
        <span>
          {t("reportedOn")}
          {": "}
          {es(request.reportedDate)}
        </span>
        {request.resolvedDate && (
          <span>
            {t("resolvedOn")}
            {": "}
            {es(request.resolvedDate)}
          </span>
        )}
      </div>
      {request.notes && (
        <div className="mt-2 p-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-800 rounded-md text-xs text-amber-800 dark:text-amber-300">
          <p className="font-medium mb-0.5">{t("latestUpdate")}</p>
          <p>{request.notes}</p>
        </div>
      )}
      {(request.status === "RESOLVED" || request.status === "CLOSED") && (
        <CEj requestId={request.id} />
      )}
    </div>
  );
}
function CEv({ requests, onAdd }) {
  const { t } = ea();
  const [l, n] = useState("");
  const [i, c] = useState("PLUMBING");
  const [m, x] = useState("");
  const [u, g] = useState("MEDIUM");
  const [h, CP] = useState(false);
  const [b, y] = useState(false);
  const [f, j] = useState(null);
  const [N, v] = useState(false);
  const w = requests.filter((e) => !e.assignedTo && e.assignedTo === null);
  const k = N ? requests : w.length > 0 ? w : requests;
  const A = async (e) => {
    e.preventDefault();
    CP(true);
    j(null);
    y(false);
    try {
      const e = await fetch("/api/portal/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: l, category: i, description: m || undefined, priority: u }),
      });
      if (e.ok) {
        const t = await e.json();
        onAdd(t);
        n("");
        x("");
        c("PLUMBING");
        g("MEDIUM");
        y(true);
        setTimeout(() => y(false), 4e3);
      } else {
        const t = await e.json();
        j(t.error ?? "Failed to submit request");
      }
    } catch {
      j("An unexpected error occurred");
    } finally {
      CP(false);
    }
  };
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-600" />
            {t("submitNewRequest")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={A} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="portal-dashboard-field">{t("issueTitle")}</Label>
              <Input id="portal-dashboard-field"
                placeholder={t("issueTitlePlaceholder")}
                value={l}
                onChange={(e) => n(e.target.value)}
                required={true}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="portal-dashboard-field-2">{t("category")}</Label>
                <select id="portal-dashboard-field-2"
                  value={i}
                  onChange={(e) => c(e.target.value)}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                >
                  {["PLUMBING", "ELECTRICAL", "HVAC", "STRUCTURAL", "APPLIANCE", "OTHER"].map(
                    (e) => (
                      <option key={e} value={e}>
                        {e.charAt(0) + e.slice(1).toLowerCase()}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="portal-dashboard-field-3">{t("priority")}</Label>
                <select id="portal-dashboard-field-3"
                  value={u}
                  onChange={(e) => g(e.target.value)}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                >
                  {["LOW", "MEDIUM", "HIGH", "URGENT"].map((e) => (
                    <option key={e} value={e}>
                      {e.charAt(0) + e.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="portal-dashboard-field-4">{t("description")}</Label>
              <Textarea id="portal-dashboard-field-4"
                placeholder={t("descriptionPlaceholder")}
                value={m}
                onChange={(e) => x(e.target.value)}
                rows={3}
              />
            </div>
            {b && (
              <div className="p-3 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 rounded-md text-sm text-green-700 dark:text-green-300">
                {t("requestSubmitted")}
              </div>
            )}
            {f && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
                {f}
              </div>
            )}
            <Button
              type="submit"
              disabled={h}
              className="bg-amber-500 hover:bg-amber-600 text-white"
            >
              {t(h ? "submitting" : "submitRequest")}
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center justify-between">
            <span className="flex items-center gap-2">
              <ClipboardText className="w-4 h-4 text-amber-600" />
              {t("myRequests")}
            </span>
            {requests.length > w.length && (
              <button
                onClick={() => v((e) => !e)}
                className="text-xs text-amber-600 hover:underline font-normal"
              >
                {N ? "Show mine only" : `Show all (${requests.length})`}
              </button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {k.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">{t("noRequestsYet")}</p>
          ) : (
            <div className="space-y-4 divide-y divide-gray-100 dark:divide-gray-800">
              {k.map((e) => (
                <div key={e.id} className="pt-4 first:pt-0">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div>
                      <p className="font-medium text-gray-800 dark:text-gray-100 text-sm">
                        {e.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {e.category.charAt(0) + e.category.slice(1).toLowerCase()}
                        {e.assignedTo && (
                          <span className="ml-1 text-blue-400">
                            {"· Assigned to "}
                            {e.assignedTo}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <CEc
                        label={e.priority}
                        className={ei[e.priority] ?? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"}
                      />
                      <CEc
                        label={e.status.replace("_", " ")}
                        className={en[e.status] ?? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"}
                      />
                    </div>
                  </div>
                  <CEN request={e} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
function CEw() {
  const { t } = ea();
  const [r, s] = useState([]);
  const [l, n] = useState(true);
  useEffect(() => {
    !(async function () {
      try {
        const e = await fetch("/api/portal/documents");
        const t = await e.json();
        s(Array.isArray(t) ? t : []);
      } catch {
      } finally {
        n(false);
      }
    })();
  }, []);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-amber-600" />
          {t("myDocuments")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {l ? (
          <div className="space-y-2">
            {[undefined, undefined, undefined, undefined].map((e, a) => (
              <div key={a} className="h-14 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : r.length === 0 ? (
          <div className="py-10 text-center">
            <FolderOpen className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-500">{t("noDocuments")}</p>
            <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">{t("noDocumentsDesc")}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {r.map((CA) => {
              var r;
              return (
                <div key={CA.id} className="flex items-center gap-3 py-2.5 border-b last:border-0">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                      {CA.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {ed[CA.type] ?? CA.type}
                      {CA.propertyName && ` \xb7 ${CA.propertyName}`}
                      {CA.unitNumber && ` \xb7 Unit ${CA.unitNumber}`}
                      {CA.size &&
                        ` \xb7 ${!(r = CA.size) ? "" : r < 1024 ? `${r} B` : r < 1048576 ? `${(r / 1024).toFixed(0)} KB` : `${(r / 1048576).toFixed(1)} MB`}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <p className="text-xs text-gray-400 hidden sm:block">{es(CA.createdAt)}</p>
                    <a
                      href={CA.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={CA.name}
                      className="flex items-center gap-1 text-xs font-medium text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 px-2.5 py-1.5 rounded-md transition-colors"
                    >
                      <DownloadSimple className="w-3.5 h-3.5" /> {t("download")}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
function CEk() {
  const [e, r] = useState("");
  const [s, l] = useState("");
  const [n, i] = useState("");
  const [d, o] = useState(false);
  const [c, m] = useState(false);
  const [x, u] = useState(false);
  const [g, h] = useState(false);
  const [CP, b] = useState(null);
  const y = async (t) => {
    t.preventDefault();
    if (s !== n) {
      return void b("Passwords don't match");
    }
    if (s.length < 8) {
      return void b("New password must be at least 8 characters");
    }
    u(true);
    b(null);
    try {
      const t = await fetch("/api/portal/profile/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: e, newPassword: s }),
      });
      if (t.ok) {
        h(true);
        r("");
        l("");
        i("");
        setTimeout(() => h(false), 4e3);
      } else {
        const e = await t.json();
        b(e.error ?? "Failed to update password");
      }
    } catch {
      b("An unexpected error occurred");
    } finally {
      u(false);
    }
  };
  return (
    <form onSubmit={y} className="space-y-3 pt-5 border-t dark:border-gray-700">
      <div className="flex items-center gap-2">
        <Lock className="w-4 h-4 text-amber-600" />
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">Change Password</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="portal-current-password" className="text-xs">Current Password</Label>
        <div className="relative">
          <Input
            id="portal-current-password"
            type={d ? "text" : "password"}
            value={e}
            onChange={(e) => r(e.target.value)}
            className="pr-9"
            required={true}
          />
          <button aria-label={d ? "Hide password" : "Show password"}
            type="button"
            onClick={() => o((e) => !e)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            tabIndex={-1}
          >
            {d ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="portal-new-password" className="text-xs">New Password</Label>
        <div className="relative">
          <Input
            id="portal-new-password"
            type={c ? "text" : "password"}
            value={s}
            onChange={(e) => l(e.target.value)}
            className="pr-9"
            required={true}
          />
          <button aria-label={c ? "Hide password" : "Show password"}
            type="button"
            onClick={() => m((e) => !e)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            tabIndex={-1}
          >
            {c ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="portal-dashboard-confirm-new-password" className="text-xs">Confirm New Password</Label>
        <Input id="portal-dashboard-confirm-new-password" type="password" value={n} onChange={(e) => i(e.target.value)} required={true} />
      </div>
      {g && (
        <p className="text-xs text-green-600 bg-green-50 border border-green-200 rounded-md px-3 py-2">
          Password updated successfully.
        </p>
      )}
      {CP && (
        <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {CP}
        </p>
      )}
      <Button
        type="submit"
        size="sm"
        disabled={x}
        className="bg-amber-500 hover:bg-amber-600 text-white"
      >
        {x ? "Saving…" : "Update Password"}
      </Button>
    </form>
  );
}
function CEA() {
  const [e, r] = useState("");
  const [s, l] = useState(false);
  const [n, i] = useState(false);
  const [d, o] = useState(null);
  const c = async (t) => {
    t.preventDefault();
    l(true);
    o(null);
    try {
      const t = await fetch("/api/portal/lease/renewal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: e || undefined }),
      });
      if (t.ok) {
        i(true);
      } else {
        const e = await t.json();
        o(e.error ?? "Failed to submit request");
      }
    } catch {
      o("An unexpected error occurred");
    } finally {
      l(false);
    }
  };
  return (
    <div className="pt-5 border-t dark:border-gray-700">
      <div className="flex items-center gap-2 mb-3">
        <ArrowCounterClockwise className="w-4 h-4 text-green-600" />
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
          Request Lease Renewal
        </p>
      </div>
      {n ? (
        <div className="p-3 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 rounded-lg text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          Renewal request sent! Your property manager will be in touch.
        </div>
      ) : (
        <form onSubmit={c} className="space-y-3">
          <p className="text-xs text-gray-500">
            Let your property manager know you'd like to renew your lease.
          </p>
          <Textarea
            placeholder="Any notes about your renewal? (e.g. preferred terms, questions)"
            value={e}
            onChange={(e) => r(e.target.value)}
            rows={2}
            className="text-sm"
          />
          {d && <p className="text-xs text-red-600">{d}</p>}
          <Button
            type="submit"
            size="sm"
            disabled={s}
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            {s ? "Sending…" : "Send Renewal Request"}
          </Button>
        </form>
      )}
    </div>
  );
}
function CEE() {
  const [e, r] = useState("");
  const [s, l] = useState("");
  const [n, i] = useState(false);
  const [d, o] = useState(false);
  const [c, m] = useState(null);
  const x = async (t) => {
    t.preventDefault();
    if (!e) {
      return void m("Please select a move-out date");
    }
    if (new Date(e) <= new Date()) {
      return void m("Move-out date must be in the future");
    }
    i(true);
    m(null);
    try {
      const t = await fetch("/api/portal/lease/moveout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moveOutDate: e, reason: s || undefined }),
      });
      if (t.ok) {
        o(true);
      } else {
        const e = await t.json();
        m(e.error ?? "Failed to submit notice");
      }
    } catch {
      m("An unexpected error occurred");
    } finally {
      i(false);
    }
  };
  const u = new Date();
  u.setDate(u.getDate() + 1);
  return (
    <div className="pt-5 border-t dark:border-gray-700">
      <div className="flex items-center gap-2 mb-3">
        <DoorOpen className="w-4 h-4 text-red-500" />
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
          Submit Move-Out Notice
        </p>
      </div>
      {d ? (
        <div className="p-3 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 rounded-lg text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          Move-out notice received. Your manager will confirm shortly.
        </div>
      ) : (
        <form onSubmit={x} className="space-y-3">
          <p className="text-xs text-gray-500">
            Give your property manager formal notice of your move-out date.
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="portal-dashboard-intended-move-out-date" className="text-xs">
              {"Intended Move-Out Date "}
              <span className="text-red-500">*</span>
            </Label>
            <Input id="portal-dashboard-intended-move-out-date"
              type="date"
              value={e}
              onChange={(e) => r(e.target.value)}
              min={u.toISOString().split("T")[0]}
              required={true}
              className="text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="portal-dashboard-reason" className="text-xs">Reason (optional)</Label>
            <Textarea id="portal-dashboard-reason"
              placeholder="e.g. relocating for work, lease not renewed…"
              value={s}
              onChange={(e) => l(e.target.value)}
              rows={2}
              className="text-sm"
            />
          </div>
          {c && <p className="text-xs text-red-600">{c}</p>}
          <Button type="submit" size="sm" variant="destructive" disabled={n}>
            {n ? "Submitting…" : "Submit Notice"}
          </Button>
        </form>
      )}
    </div>
  );
}
function CEC({ tenant }) {
  const { t } = ea();
  const [s, l] = useState(tenant.phone ?? "");
  const [n, i] = useState(tenant.emergencyContact ?? "");
  const [d, o] = useState(false);
  const [m, x] = useState(false);
  const [u, g] = useState(null);
  const h = async (e) => {
    e.preventDefault();
    o(true);
    g(null);
    x(false);
    try {
      const e = await fetch("/api/portal/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: s || null, emergencyContact: n || null }),
      });
      if (e.ok) {
        x(true);
        setTimeout(() => x(false), 3e3);
      } else {
        const t = await e.json();
        g(t.error ?? "Failed to save");
      }
    } catch {
      g("An unexpected error occurred");
    } finally {
      o(false);
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <User className="w-4 h-4 text-amber-600" />
          {t("myProfile")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={h} className="space-y-4 max-w-sm">
          <div className="space-y-1">
            <Label>{t("fullName")}</Label>
            <p className="text-sm text-gray-700 dark:text-gray-200 font-medium">
              {tenant.firstName} {tenant.lastName}
            </p>
          </div>
          <div className="space-y-1">
            <Label>{t("email")}</Label>
            <p className="text-sm text-gray-700 dark:text-gray-200">{tenant.email ?? "—"}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="portal-dashboard-field-5">{t("phoneNumber")}</Label>
            <Input id="portal-dashboard-field-5"
              value={s}
              onChange={(e) => l(e.target.value)}
              placeholder={t("phonePlaceholder")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="portal-dashboard-field-6">{t("emergencyContact")}</Label>
            <Input id="portal-dashboard-field-6"
              value={n}
              onChange={(e) => i(e.target.value)}
              placeholder={t("emergencyPlaceholder")}
            />
          </div>
          {m && (
            <div className="p-3 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 rounded-md text-sm text-green-700 dark:text-green-300">
              {t("profileSaved")}
            </div>
          )}
          {u && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
              {u}
            </div>
          )}
          <Button type="submit" disabled={d} className="bg-amber-500 hover:bg-amber-600 text-white">
            {t(d ? "saving" : "saveChanges")}
          </Button>
        </form>
        <div className="max-w-sm">
          <CEk />
        </div>
        <div className="max-w-sm">
          <CEA />
        </div>
        <div className="max-w-sm">
          <CEE />
        </div>
      </CardContent>
    </Card>
  );
}
function CEH({ onUnreadCleared }) {
  const [r, s] = useState([]);
  const [l, n] = useState(true);
  const [i, d] = useState(null);
  const [o, c] = useState("");
  const [m, x] = useState(false);
  useEffect(() => {
    fetch("/api/portal/messages")
      .then((e) => e.json())
      .then((t) => {
        if (Array.isArray(t)) {
          s(t);
        }
        onUnreadCleared();
      })
      .finally(() => n(false));
  }, []);
  const u = r.find((e) => e.id === i);
  async function g(e) {
    e.preventDefault();
    if (o.trim() && i) {
      x(true);
      try {
        const e = await fetch(`/api/portal/messages/${i}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: o.trim() }),
        });
        if (e.ok) {
          const t = await e.json();
          s((e) => e.map((e) => (e.id === i ? { ...e, messages: [...e.messages, t] } : e)));
          c("");
        }
      } finally {
        x(false);
      }
    }
  }
  return l ? (
    <div className="space-y-3 animate-pulse">
      {[1, 2].map((e) => (
        <div key={e} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl" />
      ))}
    </div>
  ) : r.length === 0 ? (
    <Card>
      <CardContent className="py-16 flex flex-col items-center text-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
          <Chat className="w-7 h-7 text-gray-300" />
        </div>
        <p className="font-semibold dark:text-white">No messages yet</p>
        <p className="text-sm text-muted-foreground">
          Messages from your property manager will appear here.
        </p>
      </CardContent>
    </Card>
  ) : u ? (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3 pb-3">
        <button aria-label="Back"
          onClick={() => d(null)}
          className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          <CaretDown className="w-5 h-5 rotate-90" />
        </button>
        <div className="flex-1 min-w-0">
          <CardTitle className="text-base truncate dark:text-white">{u.subject}</CardTitle>
          <p className="text-xs text-muted-foreground">
            {u.messages.length}
            {" message"}
            {u.messages.length !== 1 ? "s" : ""}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {u.messages.map((e) => {
            const a = e.senderType === "ADMIN";
            return (
              <div key={e.id} className={`flex ${a ? "justify-start" : "justify-end"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${a ? "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-sm" : "bg-amber-500 text-white rounded-tr-sm"}`}
                >
                  <p className="whitespace-pre-wrap">{e.body}</p>
                  <p className={`text-xs mt-1 ${a ? "text-gray-400" : "text-amber-100"}`}>
                    {a ? "Swiss Properties" : "You"}
                    {" · "}
                    {new Date(e.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <form onSubmit={g} className="flex gap-2 pt-2 border-t dark:border-gray-800">
          <textarea
            value={o}
            onChange={(e) => c(e.target.value)}
            placeholder="Type a reply…"
            rows={2}
            className="flex-1 text-sm border dark:border-gray-700 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 dark:bg-gray-800 dark:text-white dark:placeholder-gray-400"
          />
          <button aria-label="Send message"
            type="submit"
            disabled={m || !o.trim()}
            className="self-end w-10 h-10 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white flex items-center justify-center transition-colors"
          >
            <PaperPlaneTilt className="w-4 h-4" />
          </button>
        </form>
      </CardContent>
    </Card>
  ) : (
    <div className="space-y-3">
      {r.map((e) => {
        const a = e.messages[e.messages.length - 1];
        const r = e.messages.some((e) => e.senderType === "ADMIN" && !e.readAt);
        return (
          <button key={e.id} onClick={() => d(e.id)} className="w-full text-left">
            <Card
              className={`transition-all hover:shadow-md ${r ? "border-amber-400 dark:border-amber-600" : ""}`}
            >
              <CardContent className="p-4 flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${r ? "bg-amber-100 dark:bg-amber-950" : "bg-gray-100 dark:bg-gray-800"}`}
                >
                  <Chat className={`w-4 h-4 ${r ? "text-amber-600" : "text-gray-400"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p
                      className={`text-sm truncate ${r ? "font-semibold dark:text-white" : "font-medium text-gray-700 dark:text-gray-300"}`}
                    >
                      {e.subject}
                    </p>
                    {r && <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />}
                  </div>
                  {a && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {a.senderType === "ADMIN" ? "Swiss Properties: " : "You: "}
                      {a.body}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(e.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <CaretDown className="w-4 h-4 text-gray-400 -rotate-90 flex-shrink-0 self-center" />
              </CardContent>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
const PORTAL_TABS = ["overview", "payments", "maintenance", "documents", "messages", "profile"];

function CES() {
  const e = useRouter();
  const { t, dir, locale, toggle } = ea();
  const [u, g] = useState(null);
  const [h, b] = useState(true);
  const [y, f] = useState([]);
  const [j, N] = useState("overview");
  const [w, k] = useState(0);
  const [paidNotice, setPaidNotice] = useState(false);
  // Links into the portal can name a tab: card payments return with ?tab=payments&paid=1,
  // notifications link to ?tab=payments / ?tab=maintenance. Read it once on load...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab && PORTAL_TABS.includes(tab)) {
      N(tab);
    }
    if (params.get("paid") === "1") {
      setPaidNotice(true);
    }
  }, []);
  // ...then keep the address in step with the open tab, so a reload or a shared link
  // reopens it (and the one-off "paid" flag isn't shown twice).
  useEffect(() => {
    const url = j === "overview" ? window.location.pathname : `${window.location.pathname}?tab=${j}`;
    window.history.replaceState(window.history.state, "", url);
  }, [j]);
  const [A, E] = useState(false);
  useEffect(() => {
    try {
      E(localStorage.getItem("portal_dark") === "1");
    } catch {}
  }, []);
  const C = useCallback(() => {
    E((e) => {
      const t = !e;
      try {
        localStorage.setItem("portal_dark", t ? "1" : "0");
      } catch {}
      return t;
    });
  }, []);
  useEffect(() => {
    !(async function () {
      try {
        const t = await fetch("/api/portal/me");
        if (t.status === 401) {
          return void e.push("/portal/login");
        }
        const a = await t.json();
        if (a) {
          g(a);
          b(false);
        }
      } catch {
        b(false);
      }
      try {
        const e = await fetch("/api/portal/maintenance");
        const t = await e.json();
        f(Array.isArray(t) ? t : []);
      } catch {}
      try {
        const e = await fetch("/api/portal/messages?count=1");
        if (e.ok) {
          const t = await e.json();
          k(t.unread ?? 0);
        }
      } catch {}
    })();
  }, [e]);
  const H = async () => {
    await fetch("/api/portal/logout", { method: "POST" });
    e.push("/portal/login");
  };
  if (h) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full" />
      </div>
    );
  }
  if (!u) {
    return null;
  }
  const S = u.leases[0] ?? null;
  const M = S?.payments.filter((e) => e.status === "OVERDUE").length ?? 0;
  const D = y.filter((e) => e.status === "OPEN" || e.status === "IN_PROGRESS").length;
  const V = [
    { id: "overview", label: t("overview"), icon: Buildings },
    { id: "payments", label: t("payments"), icon: CreditCard },
    { id: "maintenance", label: t("maintenance"), icon: Wrench },
    { id: "documents", label: t("documents"), icon: FolderOpen },
    { id: "messages", label: "Messages", icon: Chat },
    { id: "profile", label: t("profile"), icon: User },
  ];
  const L = { overview: 0, payments: M, maintenance: D, documents: 0, messages: w, profile: 0 };
  return (
    <div className={A ? "dark" : ""}>
      <div
        className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20 sm:pb-0"
        dir={dir}
        lang={locale}
      >
        <header className="h-14 bg-white dark:bg-gray-900 border-b border-stone-100 dark:border-gray-800 sticky top-0 z-30">
          <div className="max-w-3xl mx-auto px-6 h-full flex items-center justify-between">
            <div className="relative w-48 h-8">
              <img
                src="/logo_cropped.png"
                alt="Swiss Properties"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  objectPosition: "left center",
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={C}
                className="flex items-center justify-center w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                aria-label="Toggle dark mode"
              >
                {A ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={toggle}
                className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors border border-gray-200 dark:border-gray-700 rounded-full px-2.5 py-1"
                aria-label="Toggle language"
              >
                <Translate className="w-3.5 h-3.5" />
                {locale === "en" ? "العربية" : "English"}
              </button>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden sm:block">
                {u.firstName} {u.lastName}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={H}
                className="hidden sm:flex dark:border-gray-700 dark:text-gray-300"
              >
                <SignOut className="w-4 h-4 me-1" /> {t("signOut")}
              </Button>
            </div>
          </div>
        </header>
        <div className="bg-white dark:bg-gray-900 border-b dark:border-gray-800 sticky top-14 z-30 hidden sm:block">
          <div className="max-w-3xl mx-auto px-6 flex gap-1">
            {V.map((e) => {
              const CA = e.icon;
              const r = L[e.id];
              return (
                <button
                  key={e.id}
                  onClick={() => N(e.id)}
                  className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${j === e.id ? "border-amber-500 text-amber-700 dark:text-amber-400" : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                >
                  <CA className="w-4 h-4" />
                  {e.label}
                  {r > 0 && (
                    <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 bg-red-600 text-white text-[9px] font-bold rounded-full ml-1">
                      {r > 9 ? "9+" : r}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="fixed bottom-6 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
          <W />
          <CX />
        </div>
        <main className="max-w-3xl mx-auto px-6 py-6">
          {paidNotice && (
            <div
              role="status"
              className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300"
            >
              <span>{t("paymentReceived")}</span>
              <button
                type="button"
                onClick={() => setPaidNotice(false)}
                className="shrink-0 font-medium underline underline-offset-2"
              >
                {t("dismiss")}
              </button>
            </div>
          )}
          {S || j !== "overview" ? (
            <>
              {j === "overview" && S && <CEh tenant={u} lease={S} onSwitchTab={N} />}
              {j === "payments" && <CEf leasePayments={S?.payments ?? []} />}
              {j === "maintenance" && <CEv requests={y} onAdd={(e) => f((t) => [e, ...t])} />}
              {j === "documents" && <CEw />}
              {j === "messages" && <CEH onUnreadCleared={() => k(0)} />}
              {j === "profile" && <CEC tenant={u} />}
            </>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-gray-500 dark:text-gray-400">
                {t("noActiveLease")}
              </CardContent>
            </Card>
          )}
        </main>
        <nav className="sm:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 z-20">
          <div className="flex items-stretch">
            {V.map((e) => {
              const CA = e.icon;
              const r = j === e.id;
              const s = L[e.id];
              return (
                <button
                  key={e.id}
                  onClick={() => N(e.id)}
                  className={`flex-1 relative flex flex-col items-center justify-center gap-0.5 py-3 transition-colors ${r ? "text-amber-600 dark:text-amber-400" : "text-gray-400 dark:text-gray-500 hover:text-gray-600"}`}
                >
                  <div className="relative">
                    <CA className={`w-5 h-5 ${r ? "stroke-[2.5]" : ""}`} />
                    {s > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-red-600 text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                        {s > 9 ? "9+" : s}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium leading-none">{e.label}</span>
                  {r && (
                    <span className="absolute bottom-0 h-0.5 w-10 bg-amber-500 rounded-t-full" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
export function PortalDashboard() {
  return (
    <CEt>
      <CES />
    </CEt>
  );
}
