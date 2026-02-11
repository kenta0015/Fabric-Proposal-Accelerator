/**
 * クリップボードへコピー（Secure Context でない環境では execCommand にフォールバック）
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  const value = (text ?? "").toString();
  if (!value) return false;

  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      const isSecure =
        typeof window === "undefined"
          ? false
          : Boolean((window as Window & { isSecureContext?: boolean }).isSecureContext);
      if (isSecure) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    }
  } catch {
    // Fall through to legacy copy method.
  }

  try {
    if (typeof document === "undefined") return false;

    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.width = "1px";
    textarea.style.height = "1px";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    textarea.style.zIndex = "-1";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
