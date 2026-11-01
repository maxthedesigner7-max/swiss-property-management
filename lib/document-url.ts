/**
 * Document links are rendered as clickable anchors for staff, owners and tenants.
 * Accept only same-origin paths and absolute HTTPS URLs so a pasted value cannot
 * smuggle in `javascript:`, `data:`, `file:` or an insecure external link.
 */
export function isSafeDocumentUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return false;

  // Same-origin path. Reject protocol-relative ("//evil.example") and backslashes,
  // which browsers normalise to slashes in some contexts.
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.includes("\\");
  }

  try {
    const url = new URL(trimmed);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}
