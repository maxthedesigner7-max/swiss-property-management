"use client";
// Reconstructed from the production build (module 175186).
import {
  Buildings,
  Calculator,
  CalendarDots,
  ChartBar,
  Chat,
  ClipboardText,
  CreditCard,
  CurrencyDollar,
  FileText,
  GearSix,
  MagnifyingGlass,
  Signature,
  SquaresFour,
  User,
  UserGear,
  Users,
  X,
} from "@phosphor-icons/react";
import { composeRefs } from "@radix-ui/react-compose-refs";
import { Content, Overlay, Portal, Root } from "@radix-ui/react-dialog";
import { Primitive } from "@radix-ui/react-primitive";
import { useRouter } from "next/navigation";
import {
  cloneElement,
  createContext,
  createElement,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
const n = /[\\\/_+.#"@\[\(\{&]/;
const l = /[\\\/_+.#"@\[\(\{&]/g;
const i = /[\s-]/;
const s = /[\s-]/g;
function c(e) {
  return e.toLowerCase().replace(s, " ");
}
const h = '[cmdk-group=""]';
const CCP = '[cmdk-group-items=""]';
const x = '[cmdk-item=""]';
const f = `${x}:not([aria-disabled="true"])`;
const g = "cmdk-item-select";
const b = "data-value";
const v = (e, t, a) => {
  var r;
  r = e;
  return (function e(t, a, r, c, o, d, u) {
    if (d === a.length) {
      return o === t.length ? 1 : 0.99;
    }
    const m = `${o},${d}`;
    if (undefined !== u[m]) {
      return u[m];
    }
    for (var h, p, x, f, g = c.charAt(d), b = r.indexOf(g, o), v = 0; b >= 0; ) {
      if ((h = e(t, a, r, c, b + 1, d + 1, u)) > v) {
        if (b === o) {
          h *= 1;
        } else {
          if (n.test(t.charAt(b - 1))) {
            h *= 0.8;
            if ((x = t.slice(o, b - 1).match(l)) && o > 0) {
              h *= Math.pow(0.999, x.length);
            }
          } else {
            if (i.test(t.charAt(b - 1))) {
              h *= 0.9;
              if ((f = t.slice(o, b - 1).match(s)) && o > 0) {
                h *= Math.pow(0.999, f.length);
              }
            } else {
              h *= 0.17;
              if (o > 0) {
                h *= Math.pow(0.999, b - o);
              }
            }
          }
        }
        if (t.charAt(b) !== a.charAt(d)) {
          h *= 0.9999;
        }
      }
      if (
        ((h < 0.1 && r.charAt(b - 1) === c.charAt(d + 1)) ||
          (c.charAt(d + 1) === c.charAt(d) && r.charAt(b - 1) !== c.charAt(d))) &&
        0.1 * (p = e(t, a, r, c, b + 1, d + 2, u)) > h
      ) {
        h = 0.1 * p;
      }
      if (h > v) {
        v = h;
      }
      b = r.indexOf(g, b + 1);
    }
    u[m] = v;
    return v;
  })((r = a && a.length > 0 ? `${r + " " + a.join(" ")}` : r), t, c(r), c(t), 0, 0, {});
};
const k = createContext(undefined);
const A = createContext(undefined);
const w = createContext(undefined);
const Z = forwardRef((e, t) => {
  const r = M(() => {
    var t;
    var a;
    return {
      search: "",
      value: (a = (t = e.value) != null ? t : e.defaultValue) != null ? a : "",
      selectedItemId: undefined,
      filtered: { count: 0, items: new Map(), groups: new Set() },
    };
  });
  const n = M(() => new Set());
  const l = M(() => new Map());
  const i = M(() => new Map());
  const s = M(() => new Set());
  const c = C(e);
  const {
    label,
    children,
    value,
    onValueChange,
    filter,
    shouldFilter,
    loop,
    disablePointerSelection = false,
    vimBindings = true,
    ...H
  } = e;
  const V = useId();
  const L = useId();
  const F = useId();
  const $ = useRef(null);
  const P = I();
  S(() => {
    if (undefined !== value) {
      const e = value.trim();
      r.current.value = e;
      T.emit();
    }
  }, [value]);
  S(() => {
    P(6, q);
  }, []);
  const T = useMemo(
    () => ({
      subscribe: (e) => (s.current.add(e), () => s.current.delete(e)),
      snapshot: () => r.current,
      setState: (e, t, a) => {
        var n;
        var l;
        var i;
        var s;
        if (!Object.is(r.current[e], t)) {
          r.current[e] = t;
          if (e === "search") {
            B();
            U();
            P(1, G);
          } else if (e === "value") {
            if (
              document.activeElement.hasAttribute("cmdk-input") ||
              document.activeElement.hasAttribute("cmdk-root")
            ) {
              const e = document.getElementById(F);
              if (e) {
                e.focus();
              } else {
                if (!((n = document.getElementById(V)) == null)) {
                  n.focus();
                }
              }
            }
            P(7, () => {
              var e;
              r.current.selectedItemId = (e = K()) == null ? undefined : e.id;
              T.emit();
            });
            if (!a) {
              P(5, q);
            }
            if (((l = c.current) == null ? undefined : l.value) !== undefined) {
              if (!((s = (i = c.current).onValueChange) == null)) {
                s.call(i, t != null ? t : "");
              }
              return;
            }
          }
          T.emit();
        }
      },
      emit: () => {
        s.current.forEach((e) => e());
      },
    }),
    [],
  );
  const D = useMemo(
    () => ({
      value: (e, t, a) => {
        var n;
        if (t !== ((n = i.current.get(e)) == null ? undefined : n.value)) {
          i.current.set(e, { value: t, keywords: a });
          r.current.filtered.items.set(e, O(t, a));
          P(2, () => {
            U();
            T.emit();
          });
        }
      },
      item: (e, t) => (
        n.current.add(e),
        t && (l.current.has(t) ? l.current.get(t).add(e) : l.current.set(t, new Set([e]))),
        P(3, () => {
          B();
          U();
          if (!r.current.value) {
            G();
          }
          T.emit();
        }),
        () => {
          i.current.delete(e);
          n.current.delete(e);
          r.current.filtered.items.delete(e);
          const t = K();
          P(4, () => {
            B();
            if ((t == null ? undefined : t.getAttribute("id")) === e) {
              G();
            }
            T.emit();
          });
        }
      ),
      group: (e) => (
        l.current.has(e) || l.current.set(e, new Set()),
        () => {
          i.current.delete(e);
          l.current.delete(e);
        }
      ),
      filter: () => c.current.shouldFilter,
      label: label || e["aria-label"],
      getDisablePointerSelection: () => c.current.disablePointerSelection,
      listId: V,
      inputId: F,
      labelId: L,
      listInnerRef: $,
    }),
    [],
  );
  function O(e, t) {
    var a;
    var n;
    const l = (n = (a = c.current) == null ? undefined : a.filter) != null ? n : v;
    return e ? l(e, r.current.search, t) : 0;
  }
  function U() {
    if (!r.current.search || false === c.current.shouldFilter) {
      return;
    }
    const e = r.current.filtered.items;
    const t = [];
    r.current.filtered.groups.forEach((a) => {
      const r = l.current.get(a);
      let n = 0;
      r.forEach((t) => {
        n = Math.max(e.get(t), n);
      });
      t.push([a, n]);
    });
    const a = $.current;
    W()
      .sort((t, a) => {
        var r;
        var n;
        const l = t.getAttribute("id");
        const i = a.getAttribute("id");
        return ((r = e.get(i)) != null ? r : 0) - ((n = e.get(l)) != null ? n : 0);
      })
      .forEach((e) => {
        const t = e.closest(CCP);
        if (t) {
          t.appendChild(e.parentElement === t ? e : e.closest(`${CCP} > *`));
        } else {
          a.appendChild(e.parentElement === a ? e : e.closest(`${CCP} > *`));
        }
      });
    t.sort((e, t) => t[1] - e[1]).forEach((e) => {
      var t;
      const a =
        (t = $.current) == null
          ? undefined
          : t.querySelector(`${h}[${b}="${encodeURIComponent(e[0])}"]`);
      if (!(a == null)) {
        a.parentElement.appendChild(a);
      }
    });
  }
  function G() {
    const e = W().find((e) => e.getAttribute("aria-disabled") !== "true");
    const t = e == null ? undefined : e.getAttribute(b);
    T.setState("value", t || undefined);
  }
  function B() {
    var e;
    var t;
    var a;
    var s;
    if (!r.current.search || false === c.current.shouldFilter) {
      r.current.filtered.count = n.current.size;
      return;
    }
    r.current.filtered.groups = new Set();
    let o = 0;
    for (let l of n.current) {
      const n = O(
        (t = (e = i.current.get(l)) == null ? undefined : e.value) != null ? t : "",
        (s = (a = i.current.get(l)) == null ? undefined : a.keywords) != null ? s : [],
      );
      r.current.filtered.items.set(l, n);
      if (n > 0) {
        o++;
      }
    }
    for (let [e, t] of l.current) {
      for (let a of t) {
        if (r.current.filtered.items.get(a) > 0) {
          r.current.filtered.groups.add(e);
          break;
        }
      }
    }
    r.current.filtered.count = o;
  }
  function q() {
    var e;
    var t;
    var a;
    const r = K();
    if (r) {
      if (((e = r.parentElement) == null ? undefined : e.firstChild) === r) {
        if (
          !(
            (a =
              (t = r.closest(h)) == null
                ? undefined
                : t.querySelector('[cmdk-group-heading=""]')) == null
          )
        ) {
          a.scrollIntoView({ block: "nearest" });
        }
      }
      r.scrollIntoView({ block: "nearest" });
    }
  }
  function K() {
    var e;
    return (e = $.current) == null ? undefined : e.querySelector(`${x}[aria-selected="true"]`);
  }
  function W() {
    var e;
    return Array.from(((e = $.current) == null ? undefined : e.querySelectorAll(f)) || []);
  }
  function J(e) {
    const t = W()[e];
    if (t) {
      T.setState("value", t.getAttribute(b));
    }
  }
  function X(e) {
    var t;
    const a = K();
    const r = W();
    const n = r.findIndex((e) => e === a);
    let l = r[n + e];
    if ((t = c.current) != null && t.loop) {
      l = n + e < 0 ? r[r.length - 1] : n + e === r.length ? r[0] : r[n + e];
    }
    if (l) {
      T.setState("value", l.getAttribute(b));
    }
  }
  function Y(e) {
    const t = K();
    let a = t == null ? undefined : t.closest(h);
    let r;
    for (; a && !r; ) {
      r =
        (a =
          e > 0
            ? (function (e, t) {
                let a = e.nextElementSibling;
                for (; a; ) {
                  if (a.matches(t)) {
                    return a;
                  }
                  a = a.nextElementSibling;
                }
              })(a, h)
            : (function (e, t) {
                let a = e.previousElementSibling;
                for (; a; ) {
                  if (a.matches(t)) {
                    return a;
                  }
                  a = a.previousElementSibling;
                }
              })(a, h)) == null
          ? undefined
          : a.querySelector(f);
    }
    if (r) {
      T.setState("value", r.getAttribute(b));
    } else {
      X(e);
    }
  }
  const Q = () => J(W().length - 1);
  const ee = (e) => {
    e.preventDefault();
    if (e.metaKey) {
      Q();
    } else {
      if (e.altKey) {
        Y(1);
      } else {
        X(1);
      }
    }
  };
  const et = (e) => {
    e.preventDefault();
    if (e.metaKey) {
      J(0);
    } else {
      if (e.altKey) {
        Y(-1);
      } else {
        X(-1);
      }
    }
  };
  return createElement(
    Primitive.div,
    {
      ref: t,
      tabIndex: -1,
      ...H,
      "cmdk-root": "",
      onKeyDown: (e) => {
        var t;
        if (!((t = H.onKeyDown) == null)) {
          t.call(H, e);
        }
        const a = e.nativeEvent.isComposing || e.keyCode === 229;
        if (!(e.defaultPrevented || a)) {
          switch (e.key) {
            case "n":
            case "j":
              vimBindings && e.ctrlKey && ee(e);
              break;
            case "ArrowDown":
              ee(e);
              break;
            case "p":
            case "k":
              vimBindings && e.ctrlKey && et(e);
              break;
            case "ArrowUp":
              et(e);
              break;
            case "Home":
              e.preventDefault(), J(0);
              break;
            case "End":
              e.preventDefault(), Q();
              break;
            case "Enter": {
              e.preventDefault();
              const t = K();
              if (t) {
                const e = new Event(g);
                t.dispatchEvent(e);
              }
            }
          }
        }
      },
    },
    createElement(
      "label",
      { "cmdk-label": "", htmlFor: D.inputId, id: D.labelId, style: R },
      label,
    ),
    _(e, (e) =>
      createElement(A.Provider, { value: T }, createElement(k.Provider, { value: D }, e)),
    ),
  );
});
const j = forwardRef((e, t) => {
  var r;
  var n;
  const l = useId();
  const i = useRef(null);
  const s = useContext(w);
  const c = useContext(k);
  const o = C(e);
  const h =
    (n = (r = o.current) == null ? undefined : r.forceMount) != null
      ? n
      : s == null
        ? undefined
        : s.forceMount;
  S(() => {
    if (!h) {
      return c.item(l, s == null ? undefined : s.id);
    }
  }, [h]);
  const p = F(l, i, [e.value, e.children, i], e.keywords);
  const x = useContext(A);
  const f = L((e) => e.value && e.value === p.current);
  const b = L((e) => !!h || false === c.filter() || !e.search || e.filtered.items.get(l) > 0);
  function v() {
    var e;
    var t;
    Z();
    if (!((t = (e = o.current).onSelect) == null)) {
      t.call(e, p.current);
    }
  }
  function Z() {
    x.setState("value", p.current, true);
  }
  useEffect(() => {
    const t = i.current;
    if (!(!t || e.disabled)) {
      t.addEventListener(g, v);
      return () => t.removeEventListener(g, v);
    }
  }, [b, e.onSelect, e.disabled]);
  if (!b) {
    return null;
  }
  const { disabled, value, onSelect, forceMount, keywords, ...H } = e;
  return createElement(
    Primitive.div,
    {
      ref: composeRefs(i, t),
      ...H,
      id: l,
      "cmdk-item": "",
      role: "option",
      "aria-disabled": !!disabled,
      "aria-selected": !!f,
      "data-disabled": !!disabled,
      "data-selected": !!f,
      onPointerMove: disabled || c.getDisablePointerSelection() ? undefined : Z,
      onClick: disabled ? undefined : v,
    },
    e.children,
  );
});
const N = forwardRef((e, t) => {
  const { heading, children, forceMount, ...i } = e;
  const s = useId();
  const c = useRef(null);
  const o = useRef(null);
  const h = useId();
  const p = useContext(k);
  const x = L((e) => !!forceMount || false === p.filter() || !e.search || e.filtered.groups.has(s));
  S(() => p.group(s), []);
  F(s, c, [e.value, e.heading, o]);
  const f = useMemo(() => ({ id: s, forceMount: forceMount }), [forceMount]);
  return createElement(
    Primitive.div,
    {
      ref: composeRefs(c, t),
      ...i,
      "cmdk-group": "",
      role: "presentation",
      hidden: !x || undefined,
    },
    heading &&
      createElement(
        "div",
        { ref: o, "cmdk-group-heading": "", "aria-hidden": true, id: h },
        heading,
      ),
    _(e, (e) =>
      createElement(
        "div",
        { "cmdk-group-items": "", role: "group", "aria-labelledby": heading ? h : undefined },
        createElement(w.Provider, { value: f }, e),
      ),
    ),
  );
});
const E = forwardRef((e, t) => {
  const { alwaysRender, ...n } = e;
  const l = useRef(null);
  const i = L((e) => !e.search);
  return alwaysRender || i
    ? createElement(Primitive.div, {
        ref: composeRefs(l, t),
        ...n,
        "cmdk-separator": "",
        role: "separator",
      })
    : null;
});
const y = forwardRef((e, t) => {
  const { onValueChange, ...n } = e;
  const l = e.value != null;
  const i = useContext(A);
  const s = L((e) => e.search);
  const c = L((e) => e.selectedItemId);
  const o = useContext(k);
  useEffect(() => {
    if (e.value != null) {
      i.setState("search", e.value);
    }
  }, [e.value]);
  return createElement(Primitive.input, {
    ref: t,
    ...n,
    "cmdk-input": "",
    autoComplete: "off",
    autoCorrect: "off",
    spellCheck: false,
    "aria-autocomplete": "list",
    role: "combobox",
    "aria-expanded": true,
    "aria-controls": o.listId,
    "aria-labelledby": o.labelId,
    "aria-activedescendant": c,
    id: o.inputId,
    type: "text",
    value: l ? e.value : s,
    onChange: (e) => {
      if (!l) {
        i.setState("search", e.target.value);
      }
      if (!(onValueChange == null)) {
        onValueChange(e.target.value);
      }
    },
  });
});
const z = forwardRef((e, t) => {
  const { children, label = "Suggestions", ...l } = e;
  const i = useRef(null);
  const s = useRef(null);
  const c = L((e) => e.selectedItemId);
  const o = useContext(k);
  useEffect(() => {
    if (s.current && i.current) {
      const e = s.current;
      const t = i.current;
      let a;
      const r = new ResizeObserver(() => {
        a = requestAnimationFrame(() => {
          const a = e.offsetHeight;
          t.style.setProperty("--cmdk-list-height", a.toFixed(1) + "px");
        });
      });
      r.observe(e);
      return () => {
        cancelAnimationFrame(a);
        r.unobserve(e);
      };
    }
  }, []);
  return createElement(
    Primitive.div,
    {
      ref: composeRefs(i, t),
      ...l,
      "cmdk-list": "",
      role: "listbox",
      tabIndex: -1,
      "aria-activedescendant": c,
      "aria-label": label,
      id: o.listId,
    },
    _(e, (e) =>
      createElement("div", { ref: composeRefs(s, o.listInnerRef), "cmdk-list-sizer": "" }, e),
    ),
  );
});
const H = forwardRef((e, t) => {
  const { open, onOpenChange, overlayClassName, contentClassName, container, ...c } = e;
  return createElement(
    Root,
    { open: open, onOpenChange: onOpenChange },
    createElement(
      Portal,
      { container: container },
      createElement(Overlay, { "cmdk-overlay": "", className: overlayClassName }),
      createElement(
        Content,
        { "aria-label": e.label, "cmdk-dialog": "", className: contentClassName },
        createElement(Z, { ref: t, ...c }),
      ),
    ),
  );
});
const V = Object.assign(Z, {
  List: z,
  Item: j,
  Input: y,
  Group: N,
  Separator: E,
  Dialog: H,
  Empty: forwardRef((e, t) =>
    L((e) => e.filtered.count === 0)
      ? createElement(Primitive.div, { ref: t, ...e, "cmdk-empty": "", role: "presentation" })
      : null,
  ),
  Loading: forwardRef((e, t) => {
    const { progress, children, label = "Loading...", ...i } = e;
    return createElement(
      Primitive.div,
      {
        ref: t,
        ...i,
        "cmdk-loading": "",
        role: "progressbar",
        "aria-valuenow": progress,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-label": label,
      },
      _(e, (e) => createElement("div", { "aria-hidden": true }, e)),
    );
  }),
});
function C(e) {
  const t = useRef(e);
  S(() => {
    t.current = e;
  });
  return t;
}
const S = "u" < typeof window ? useEffect : useLayoutEffect;
function M(e) {
  const t = useRef();
  if (undefined === t.current) {
    t.current = e();
  }
  return t;
}
function L(e) {
  const t = useContext(A);
  const r = () => e(t.snapshot());
  return useSyncExternalStore(t.subscribe, r, r);
}
function F(e, t, r, n = []) {
  const l = useRef();
  const i = useContext(k);
  S(() => {
    var a;
    const s = (() => {
      var e;
      for (let t of r) {
        if (typeof t == "string") {
          return t.trim();
        }
        if (typeof t == "object" && "current" in t) {
          return t.current
            ? (e = t.current.textContent) == null
              ? undefined
              : e.trim()
            : l.current;
        }
      }
    })();
    const c = n.map((e) => e.trim());
    i.value(e, s, c);
    if (!((a = t.current) == null)) {
      a.setAttribute(b, s);
    }
    l.current = s;
  });
  return l;
}
const I = () => {
  const [e, t] = useState();
  const r = M(() => new Map());
  S(() => {
    r.current.forEach((e) => e());
    r.current = new Map();
  }, [e]);
  return (e, a) => {
    r.current.set(e, a);
    t({});
  };
};
function _({ asChild, children }, r) {
  let n;
  return asChild && isValidElement(children)
    ? cloneElement(
        typeof (n = children.type) == "function"
          ? n(children.props)
          : "render" in n
            ? n.render(children.props)
            : children,
        { ref: children.ref },
        r(children.props.children),
      )
    : r(children);
}
const R = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: "0",
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  borderWidth: "0",
};
const en = [
  { label: "Dashboard", href: "/", icon: SquaresFour, group: "Overview" },
  { label: "Calendar", href: "/calendar", icon: CalendarDots, group: "Overview" },
  { label: "Tenants", href: "/tenants", icon: Users, group: "People & Leases" },
  { label: "Leases", href: "/leases", icon: FileText, group: "People & Leases" },
  { label: "Contracts", href: "/contracts", icon: Signature, group: "Documents" },
  { label: "Payments", href: "/payments", icon: CreditCard, group: "Finance" },
  { label: "Accounting", href: "/accounting", icon: Calculator, group: "Finance" },
  { label: "Properties", href: "/properties", icon: Buildings, group: "Properties" },
  { label: "Messages", href: "/messages", icon: Chat, group: "Communications" },
  { label: "Reports", href: "/reports", icon: ChartBar, group: "Admin" },
  { label: "Audit Log", href: "/audit", icon: ClipboardText, group: "Admin" },
  { label: "Users", href: "/users", icon: UserGear, group: "Admin" },
  { label: "Account", href: "/account", icon: GearSix, group: "Admin" },
].reduce((e, t) => ((e[t.group] ??= []).push(t), e), {});
const el = { tenants: [], properties: [], leases: [], payments: [] };
export function CommandPalette({ defaultOpen = false }: { defaultOpen?: boolean } = {}) {
  const e = useRouter();
  const [n, l] = useState(defaultOpen);
  const [i, s] = useState("");
  const [c, o] = useState(el);
  const [d, u] = useState(false);
  const m = useRef(null);
  useEffect(() => {
    const e = (e) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        l((e) => !e);
      }
      if (e.key === "Escape") {
        l(false);
      }
    };
    const t = () => l(true);
    document.addEventListener("keydown", e);
    document.addEventListener("open-command-palette", t);
    return () => {
      document.removeEventListener("keydown", e);
      document.removeEventListener("open-command-palette", t);
    };
  }, []);
  useEffect(
    () =>
      (m.current && clearTimeout(m.current), i.length < 2)
        ? void o(el)
        : ((m.current = setTimeout(async () => {
            u(true);
            try {
              const e = await fetch(`/api/search?q=${encodeURIComponent(i)}`);
              if (e.ok) {
                o(await e.json());
              }
            } catch {
            } finally {
              u(false);
            }
          }, 220)),
          () => {
            if (m.current) {
              clearTimeout(m.current);
            }
          }),
    [i],
  );
  useEffect(() => {
    if (!n) {
      s("");
      o(el);
    }
  }, [n]);
  const h = useCallback(
    (t) => {
      l(false);
      e.push(t);
    },
    [e],
  );
  const CP = c.tenants.length + c.properties.length + c.leases.length + c.payments.length > 0;
  return n ? (
    <>
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={() => l(false)} />
      <div className="fixed left-1/2 top-[15vh] z-50 w-full max-w-[580px] -translate-x-1/2">
        <V
          shouldFilter={!CP}
          className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:bg-zinc-950 dark:border-zinc-800"
        >
          <div className="flex items-center gap-2 border-b border-zinc-100 px-4 dark:border-zinc-800">
            <MagnifyingGlass
              className={`w-4 h-4 flex-shrink-0 ${d ? "text-brand-500 animate-pulse" : "text-zinc-400"}`}
            />
            <V.Input
              autoFocus={true}
              value={i}
              onValueChange={s}
              placeholder="Search pages or data…"
              className="h-12 flex-1 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 outline-none dark:text-zinc-100"
            />
            {i && (
              <button aria-label="Clear search"
                onClick={() => s("")}
                className="rounded-md p-1 text-zinc-400 hover:text-zinc-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <V.List className="max-h-[420px] overflow-y-auto overscroll-contain p-2">
            <V.Empty className="py-10 text-center text-sm text-zinc-400">
              {d ? "Searching…" : "No results found."}
            </V.Empty>
            {c.tenants.length > 0 && (
              <V.Group
                heading="Tenants"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-brand-600 [&_[cmdk-group-heading]]:dark:text-brand-400"
              >
                {c.tenants.map((e) => (
                  <V.Item
                    key={`tenant-${e.id}`}
                    value={`tenant ${e.firstName} ${e.lastName} ${e.email ?? ""}`}
                    onSelect={() => h(`/tenants/${e.id}`)}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-700 aria-selected:bg-brand-50 aria-selected:text-brand-900 dark:text-zinc-300 dark:aria-selected:bg-brand-950/30"
                  >
                    <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center flex-shrink-0 dark:bg-zinc-900">
                      <User className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">
                        {e.firstName} {e.lastName}
                      </p>
                      {e.email && <p className="text-xs text-zinc-400 truncate">{e.email}</p>}
                    </div>
                    <span className="text-xs text-zinc-300">Tenant →</span>
                  </V.Item>
                ))}
              </V.Group>
            )}
            {c.properties.length > 0 && (
              <V.Group
                heading="Properties"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-brand-600 [&_[cmdk-group-heading]]:dark:text-brand-400"
              >
                {c.properties.map((e) => (
                  <V.Item
                    key={`prop-${e.id}`}
                    value={`property ${e.name} ${e.city}`}
                    onSelect={() => h(`/properties/${e.id}`)}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-700 aria-selected:bg-brand-50 aria-selected:text-brand-900 dark:text-zinc-300 dark:aria-selected:bg-brand-950/30"
                  >
                    <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center flex-shrink-0 dark:bg-zinc-900">
                      <Buildings className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{e.name}</p>
                      <p className="text-xs text-zinc-400">{e.city}</p>
                    </div>
                    <span className="text-xs text-zinc-300">Property →</span>
                  </V.Item>
                ))}
              </V.Group>
            )}
            {c.leases.length > 0 && (
              <V.Group
                heading="Leases"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-brand-600 [&_[cmdk-group-heading]]:dark:text-brand-400"
              >
                {c.leases.map((e) => (
                  <V.Item
                    key={`lease-${e.id}`}
                    value={`lease ${e.tenant.firstName} ${e.tenant.lastName} ${e.unit.property.name}`}
                    onSelect={() => h(`/leases/${e.id}`)}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-700 aria-selected:bg-brand-50 aria-selected:text-brand-900 dark:text-zinc-300 dark:aria-selected:bg-brand-950/30"
                  >
                    <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center flex-shrink-0 dark:bg-zinc-900">
                      <FileText className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">
                        {e.tenant.firstName} {e.tenant.lastName}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {e.unit.property.name}
                        {" · Unit "}
                        {e.unit.unitNumber}
                        {" · "}
                        {e.status}
                      </p>
                    </div>
                    <span className="text-xs text-zinc-300">Lease →</span>
                  </V.Item>
                ))}
              </V.Group>
            )}
            {c.payments.length > 0 && (
              <V.Group
                heading="Payments"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-brand-600 [&_[cmdk-group-heading]]:dark:text-brand-400"
              >
                {c.payments.map((e) => (
                  <V.Item
                    key={`pay-${e.id}`}
                    value={`payment ${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`}
                    onSelect={() => h(`/payments/${e.id}`)}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-700 aria-selected:bg-brand-50 aria-selected:text-brand-900 dark:text-zinc-300 dark:aria-selected:bg-brand-950/30"
                  >
                    <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center flex-shrink-0 dark:bg-zinc-900">
                      <CurrencyDollar className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">
                        {e.lease.tenant.firstName} {e.lease.tenant.lastName}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {"AED "}
                        {Number(e.amount).toLocaleString()}
                        {" · "}
                        {e.status}
                      </p>
                    </div>
                    <span className="text-xs text-zinc-300">Payment →</span>
                  </V.Item>
                ))}
              </V.Group>
            )}
            {!CP &&
              Object.entries(en).map(([e, a]) => (
                <V.Group
                  key={e}
                  heading={e}
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-zinc-400"
                >
                  {a.map((e) => {
                    const CA = e.icon;
                    return (
                      <V.Item
                        key={e.href}
                        value={`${e.label} ${e.group}`}
                        onSelect={() => h(e.href)}
                        className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-700 aria-selected:bg-brand-50 aria-selected:text-brand-900 dark:text-zinc-300 dark:aria-selected:bg-brand-950/30"
                      >
                        <CA className="w-4 h-4 flex-shrink-0 text-zinc-400" />
                        <span className="flex-1">{e.label}</span>
                      </V.Item>
                    );
                  })}
                </V.Group>
              ))}
          </V.List>
          <div className="flex items-center gap-3 border-t border-zinc-100 px-4 py-2.5 dark:border-zinc-800">
            <span className="text-[10px] text-zinc-400">
              <kbd className="rounded border border-zinc-200 px-1 py-0.5 font-mono text-[10px] dark:border-zinc-700">
                ↑↓
              </kbd>
              {" navigate"}
            </span>
            <span className="text-[10px] text-zinc-400">
              <kbd className="rounded border border-zinc-200 px-1 py-0.5 font-mono text-[10px] dark:border-zinc-700">
                ↵
              </kbd>
              {" open"}
            </span>
            <span className="text-[10px] text-zinc-400">
              <kbd className="rounded border border-zinc-200 px-1 py-0.5 font-mono text-[10px] dark:border-zinc-700">
                esc
              </kbd>
              {" close"}
            </span>
            {i.length >= 2 && (
              <span className="ml-auto text-[10px] text-zinc-400">
                {CP ? "Showing live results" : "No data matched"}
              </span>
            )}
          </div>
        </V>
      </div>
    </>
  ) : null;
}
