"use client";

import { useState } from "react";

export default function CopyHtmlButton({ html }: { html: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      // noop
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className="border rounded px-3 py-1.5 text-sm hover:bg-gray-50"
    >
      {copied ? "복사됨" : "HTML 복사"}
    </button>
  );
}

