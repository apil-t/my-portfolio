"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  const copied = status === "copied";

  return (
    <div className="copy-email">
      <button
        className="copy-button"
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied. Copy email address again" : "Copy email address"}
      >
        {copied ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
      <span className={status === "error" ? "copy-error" : "sr-only"} role="status">
        {copied && "Email address copied."}
        {status === "error" && "Select the email address to copy it manually."}
      </span>
    </div>
  );
}
