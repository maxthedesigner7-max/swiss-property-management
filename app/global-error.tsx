"use client";
// Reconstructed from the production build (module 253348).
import { useEffect } from "react";
let e;
let s;
let i;
const o = "10.63.0";
const a = globalThis;
function c(t) {
  const e = (t.__SENTRY__ = t.__SENTRY__ || {});
  e.version = e.version || o;
  return (e[o] = e[o] || {});
}
function h(t, e, s = a) {
  const i = (s.__SENTRY__ = s.__SENTRY__ || {});
  const n = (i[o] = i[o] || {});
  return n[t] || (n[t] = e());
}
const u = "u" < typeof __SENTRY_DEBUG__ || __SENTRY_DEBUG__;
const _ = {};
function l(t, ...e) {
  if (
    u &&
    (function () {
      return u ? h("loggerSettings", () => ({ enabled: false })) : { enabled: false };
    })().enabled
  ) {
    (function (t) {
      if (!("console" in a)) {
        return t();
      }
      const e = a.console;
      const s = {};
      const i = Object.keys(_);
      i.forEach((t) => {
        const i = _[t];
        s[t] = e[t];
        e[t] = i;
      });
      try {
        return t();
      } finally {
        i.forEach((t) => {
          e[t] = s[t];
        });
      }
    })(() => {
      a.console[t](`Sentry Logger [${t}]:`, ...e);
    });
  }
}
const d = function (...t) {
  l("log", ...t);
};
const CP = function (...t) {
  l("warn", ...t);
};
const f = Object.prototype.toString;
function g(t) {
  if (undefined !== e) {
    return e ? e(t) : t();
  }
  const s = Symbol.for("__SENTRY_SAFE_RANDOM_ID_WRAPPER__");
  return s in a && typeof a[s] == "function" ? (e = a[s])(t) : ((e = null), t());
}
function m() {
  return g(() => Math.random());
}
function b(t = a.crypto || a.msCrypto) {
  try {
    if (t?.randomUUID) {
      return g(() => t.randomUUID()).replace(/-/g, "");
    }
  } catch {}
  if (!s) {
    s = "10000000100040008000100000000000";
  }
  return s.replace(/[018]/g, (t) => (t ^ ((15 & (16 * m())) >> (t / 4))).toString(16));
}
function v() {
  return g(() => Date.now()) / 1e3;
}
const x = "_sentrySpan";
function S(t, e) {
  if (e) {
    const s = (function (t) {
      try {
        const e = a.WeakRef;
        if (typeof e == "function") {
          return new e(t);
        }
      } catch {}
      return t;
    })(e);
    try {
      Object.defineProperty(t, x, { value: s, writable: true, configurable: true });
    } catch {
      if (u) {
        d(`Failed to add non-enumerable property "${String(x)}" to object`, t);
      }
    }
  } else {
    delete t[x];
  }
}
function y(t) {
  const e = t[x];
  if (e) {
    if (typeof e == "object" && "deref" in e && typeof e.deref == "function") {
      try {
        return e.deref();
      } catch {
        return;
      }
    }
    return e;
  }
}
class E {
  constructor() {
    this._notifyingListeners = false;
    this._scopeListeners = [];
    this._eventProcessors = [];
    this._breadcrumbs = [];
    this._attachments = [];
    this._user = {};
    this._tags = {};
    this._attributes = {};
    this._extra = {};
    this._contexts = {};
    this._sdkProcessingMetadata = {};
    this._propagationContext = { traceId: b(), sampleRand: m() };
  }
  clone() {
    const t = new E();
    t._breadcrumbs = [...this._breadcrumbs];
    t._tags = { ...this._tags };
    t._attributes = { ...this._attributes };
    t._extra = { ...this._extra };
    t._contexts = { ...this._contexts };
    if (this._contexts.flags) {
      t._contexts.flags = { values: [...this._contexts.flags.values] };
    }
    t._user = this._user;
    t._level = this._level;
    t._session = this._session;
    t._transactionName = this._transactionName;
    t._fingerprint = this._fingerprint;
    t._eventProcessors = [...this._eventProcessors];
    t._attachments = [...this._attachments];
    t._sdkProcessingMetadata = { ...this._sdkProcessingMetadata };
    t._propagationContext = { ...this._propagationContext };
    t._client = this._client;
    t._lastEventId = this._lastEventId;
    t._conversationId = this._conversationId;
    S(t, y(this));
    return t;
  }
  setClient(t) {
    this._client = t;
  }
  setLastEventId(t) {
    this._lastEventId = t;
  }
  getClient() {
    return this._client;
  }
  lastEventId() {
    return this._lastEventId;
  }
  addScopeListener(t) {
    this._scopeListeners.push(t);
  }
  addEventProcessor(t) {
    this._eventProcessors.push(t);
    return this;
  }
  setUser(t) {
    this._user = t || {
      email: undefined,
      id: undefined,
      ip_address: undefined,
      username: undefined,
    };
    if (this._session) {
      (function (t, e = {}) {
        if (e.user) {
          if (!t.ipAddress && e.user.ip_address) {
            t.ipAddress = e.user.ip_address;
          }
          if (!(t.did || e.did)) {
            t.did = e.user.id || e.user.email || e.user.username;
          }
        }
        t.timestamp =
          e.timestamp ||
          (
            i ??
            (i = (function () {
              const { performance } = a;
              if (!performance?.now || !performance.timeOrigin) {
                return v;
              }
              const e = performance.timeOrigin;
              return () => (e + g(() => performance.now())) / 1e3;
            })())
          )();
        if (e.abnormal_mechanism) {
          t.abnormal_mechanism = e.abnormal_mechanism;
        }
        if (e.ignoreDuration) {
          t.ignoreDuration = e.ignoreDuration;
        }
        if (e.sid) {
          t.sid = e.sid.length === 32 ? e.sid : b();
        }
        if (undefined !== e.init) {
          t.init = e.init;
        }
        if (!t.did && e.did) {
          t.did = `${e.did}`;
        }
        if (typeof e.started == "number") {
          t.started = e.started;
        }
        if (t.ignoreDuration) {
          t.duration = undefined;
        } else if (typeof e.duration == "number") {
          t.duration = e.duration;
        } else {
          const e = t.timestamp - t.started;
          t.duration = e >= 0 ? e : 0;
        }
        if (e.release) {
          t.release = e.release;
        }
        if (e.environment) {
          t.environment = e.environment;
        }
        if (!t.ipAddress && e.ipAddress) {
          t.ipAddress = e.ipAddress;
        }
        if (!t.userAgent && e.userAgent) {
          t.userAgent = e.userAgent;
        }
        if (typeof e.errors == "number") {
          t.errors = e.errors;
        }
        if (e.status) {
          t.status = e.status;
        }
      })(this._session, { user: t });
    }
    this._notifyScopeListeners();
    return this;
  }
  getUser() {
    return this._user;
  }
  setConversationId(t) {
    this._conversationId = t || undefined;
    this._notifyScopeListeners();
    return this;
  }
  setTags(t) {
    this._tags = { ...this._tags, ...t };
    this._notifyScopeListeners();
    return this;
  }
  setTag(t, e) {
    return this.setTags({ [t]: e });
  }
  setAttributes(t) {
    this._attributes = { ...this._attributes, ...t };
    this._notifyScopeListeners();
    return this;
  }
  setAttribute(t, e) {
    return this.setAttributes({ [t]: e });
  }
  removeAttribute(t) {
    if (t in this._attributes) {
      delete this._attributes[t];
      this._notifyScopeListeners();
    }
    return this;
  }
  setExtras(t) {
    this._extra = { ...this._extra, ...t };
    this._notifyScopeListeners();
    return this;
  }
  setExtra(t, e) {
    this._extra = { ...this._extra, [t]: e };
    this._notifyScopeListeners();
    return this;
  }
  setFingerprint(t) {
    this._fingerprint = t;
    this._notifyScopeListeners();
    return this;
  }
  setLevel(t) {
    this._level = t;
    this._notifyScopeListeners();
    return this;
  }
  setTransactionName(t) {
    this._transactionName = t;
    this._notifyScopeListeners();
    return this;
  }
  setContext(t, e) {
    if (e === null) {
      delete this._contexts[t];
    } else {
      this._contexts[t] = e;
    }
    this._notifyScopeListeners();
    return this;
  }
  setSession(t) {
    if (t) {
      this._session = t;
    } else {
      delete this._session;
    }
    this._notifyScopeListeners();
    return this;
  }
  getSession() {
    return this._session;
  }
  update(t) {
    if (!t) {
      return this;
    }
    const e = typeof t == "function" ? t(this) : t;
    const {
      tags,
      attributes,
      extra,
      user,
      contexts,
      level,
      fingerprint = [],
      propagationContext,
      conversationId,
    } = (e instanceof E ? e.getScopeData() : f.call(e) === "[object Object]" ? t : undefined) || {};
    this._tags = { ...this._tags, ...tags };
    this._attributes = { ...this._attributes, ...attributes };
    this._extra = { ...this._extra, ...extra };
    this._contexts = { ...this._contexts, ...contexts };
    if (user && Object.keys(user).length) {
      this._user = user;
    }
    if (level) {
      this._level = level;
    }
    if (fingerprint.length) {
      this._fingerprint = fingerprint;
    }
    if (propagationContext) {
      this._propagationContext = propagationContext;
    }
    if (conversationId) {
      this._conversationId = conversationId;
    }
    return this;
  }
  clear() {
    this._breadcrumbs = [];
    this._tags = {};
    this._attributes = {};
    this._extra = {};
    this._user = {};
    this._contexts = {};
    this._level = undefined;
    this._transactionName = undefined;
    this._fingerprint = undefined;
    this._session = undefined;
    this._conversationId = undefined;
    S(this, undefined);
    this._attachments = [];
    this.setPropagationContext({ traceId: b(), sampleRand: m() });
    this._notifyScopeListeners();
    return this;
  }
  addBreadcrumb(t, e) {
    const s = typeof e == "number" ? e : 100;
    if (s <= 0) {
      return this;
    }
    const i = {
      timestamp: v(),
      ...t,
      message: t.message
        ? (function (t, e = 0) {
            return typeof t != "string" || e === 0 || t.length <= e ? t : `${t.slice(0, e)}...`;
          })(t.message, 2048)
        : t.message,
    };
    this._breadcrumbs.push(i);
    if (this._breadcrumbs.length > s) {
      this._breadcrumbs = this._breadcrumbs.slice(-s);
      this._client?.recordDroppedEvent("buffer_overflow", "log_item");
    }
    this._notifyScopeListeners();
    return this;
  }
  getLastBreadcrumb() {
    return this._breadcrumbs[this._breadcrumbs.length - 1];
  }
  clearBreadcrumbs() {
    this._breadcrumbs = [];
    this._notifyScopeListeners();
    return this;
  }
  addAttachment(t) {
    this._attachments.push(t);
    return this;
  }
  clearAttachments() {
    this._attachments = [];
    return this;
  }
  getScopeData() {
    return {
      breadcrumbs: this._breadcrumbs,
      attachments: this._attachments,
      contexts: this._contexts,
      tags: this._tags,
      attributes: this._attributes,
      extra: this._extra,
      user: this._user,
      level: this._level,
      fingerprint: this._fingerprint || [],
      eventProcessors: this._eventProcessors,
      propagationContext: this._propagationContext,
      sdkProcessingMetadata: this._sdkProcessingMetadata,
      transactionName: this._transactionName,
      span: y(this),
      conversationId: this._conversationId,
    };
  }
  setSDKProcessingMetadata(t) {
    this._sdkProcessingMetadata = (function t(e, s, i = 2) {
      if (!s || typeof s != "object" || i <= 0) {
        return s;
      }
      if (e && Object.keys(s).length === 0) {
        return e;
      }
      const n = { ...e };
      for (let e in s) {
        if (Object.prototype.hasOwnProperty.call(s, e)) {
          n[e] = t(n[e], s[e], i - 1);
        }
      }
      return n;
    })(this._sdkProcessingMetadata, t, 2);
    return this;
  }
  setPropagationContext(t) {
    this._propagationContext = t;
    return this;
  }
  getPropagationContext() {
    return this._propagationContext;
  }
  captureException(t, e) {
    const s = e?.event_id || b();
    if (!this._client) {
      if (u) {
        CP("No client configured on scope - will not capture exception!");
      }
      return s;
    }
    const i = Error("Sentry syntheticException");
    this._client.captureException(
      t,
      { originalException: t, syntheticException: i, ...e, event_id: s },
      this,
    );
    return s;
  }
  captureMessage(t, e, s) {
    const i = s?.event_id || b();
    if (!this._client) {
      if (u) {
        CP("No client configured on scope - will not capture message!");
      }
      return i;
    }
    const n = s?.syntheticException ?? Error(t);
    this._client.captureMessage(
      t,
      e,
      { originalException: t, syntheticException: n, ...s, event_id: i },
      this,
    );
    return i;
  }
  captureEvent(t, e) {
    const s = t.event_id || e?.event_id || b();
    if (this._client) {
      this._client.captureEvent(t, { ...e, event_id: s }, this);
    } else {
      if (u) {
        CP("No client configured on scope - will not capture event!");
      }
    }
    return s;
  }
  _notifyScopeListeners() {
    if (!this._notifyingListeners) {
      this._notifyingListeners = true;
      this._scopeListeners.forEach((t) => {
        t(this);
      });
      this._notifyingListeners = false;
    }
  }
}
const w = (t) => t instanceof Promise && !t[L];
const L = Symbol("chained PromiseLike");
class k {
  constructor(t, e) {
    let s;
    let i;
    s = t || new E();
    i = e || new E();
    this._stack = [{ scope: s }];
    this._isolationScope = i;
  }
  withScope(t) {
    var e;
    var s;
    var i;
    var n;
    let r;
    const o = this._pushScope();
    try {
      r = t(o);
    } catch (t) {
      throw (this._popScope(), t);
    }
    e = r;
    if (e?.then && typeof e.then == "function") {
      let t;
      s = r;
      i = () => this._popScope();
      n = () => this._popScope();
      return w(
        (t = s.then(
          (t) => (i(t), t),
          (t) => {
            throw (n(t), t);
          },
        )),
      ) && w(s)
        ? t
        : ((t, e) => {
            if (!e) {
              return t;
            }
            let s = false;
            for (let i in t) {
              if (i in e) {
                continue;
              }
              s = true;
              const n = t[i];
              if (typeof n == "function") {
                Object.defineProperty(e, i, {
                  value: (...e) => n.apply(t, e),
                  enumerable: true,
                  configurable: true,
                  writable: true,
                });
              } else {
                e[i] = n;
              }
            }
            if (s) {
              Object.assign(e, { [L]: true });
            }
            return e;
          })(s, t);
    }
    this._popScope();
    return r;
  }
  getClient() {
    return this.getStackTop().client;
  }
  getScope() {
    return this.getStackTop().scope;
  }
  getIsolationScope() {
    return this._isolationScope;
  }
  getStackTop() {
    return this._stack[this._stack.length - 1];
  }
  _pushScope() {
    const t = this.getScope().clone();
    this._stack.push({ client: this.getClient(), scope: t });
    return t;
  }
  _popScope() {
    return !(this._stack.length <= 1) && !!this._stack.pop();
  }
}
function j() {
  const t = (c(a), a);
  const e = c(t);
  return (e.stack =
    e.stack ||
    new k(
      h("defaultCurrentScope", () => new E()),
      h("defaultIsolationScope", () => new E()),
    ));
}
function C(t) {
  return j().withScope(t);
}
function N(t, e) {
  const s = j();
  return s.withScope(() => ((s.getStackTop().scope = t), e(t)));
}
function P(t) {
  return j().withScope(() => t(j().getIsolationScope()));
}
RegExp("^[ \\t]*([0-9a-f]{32})?-?([0-9a-f]{16})?-?([01])?[ \\t]*$");
const I = ["user", "level", "extra", "contexts", "tags", "fingerprint", "propagationContext"];
export default function RootGlobalError({ error, reset }) {
  useEffect(() => {
    let e;
    let s;
    if (process.default.env.NEXT_PUBLIC_SENTRY_DSN) {
      ((s = (c(a), a)),
      ((e = c(s)).acs
        ? e.acs
        : {
            withIsolationScope: P,
            withScope: C,
            withSetScope: N,
            withSetIsolationScope: (t, e) => P(e),
            getCurrentScope: () => j().getScope(),
            getIsolationScope: () => j().getIsolationScope(),
          }
      ).getCurrentScope()).captureException(
        error,
        (function (t) {
          if (t) {
            var e;
            return (e = t) instanceof E ||
              typeof e == "function" ||
              Object.keys(t).some((t) => I.includes(t))
              ? { captureContext: t }
              : t;
          }
        })(undefined),
      );
    }
  }, [error]);
  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-7 h-7 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h2>
            <p className="text-gray-500 text-sm mb-6">
              An unexpected error occurred. The team has been notified.
            </p>
            <button
              onClick={reset}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
