"use client";

import { useEffect } from "react";

export function CustomHeadHtml({ html }: { html: string }) {
  useEffect(() => {
    const source = html.trim();
    if (!source) return;

    const container = document.createElement("div");
    container.innerHTML = source;
    const added: Node[] = [];

    for (const node of [...container.childNodes]) {
      if (node.nodeName === "SCRIPT") {
        const original = node as HTMLScriptElement;
        const script = document.createElement("script");
        for (const attr of original.attributes) {
          script.setAttribute(attr.name, attr.value);
        }
        script.text = original.text;
        document.head.appendChild(script);
        added.push(script);
      } else {
        document.head.appendChild(node);
        added.push(node);
      }
    }

    return () => {
      for (const node of added) node.parentNode?.removeChild(node);
    };
  }, [html]);

  return null;
}
