"use client";

import React, { useEffect, useRef, useState } from "react";

// The official "Sign in with Google" button (Google Identity Services). When a student picks their account,
// Google hands us a signed "credential"; we pass it up and the backend checks it. We never see a Google password.
const GSI_SRC = "https://accounts.google.com/gsi/client";

interface Props {
  clientId: string;
  onCredential: (credential: string) => void;
  onError?: (message: string) => void;
  hostedDomain?: string; // only a hint to Google's account picker; the backend is what really enforces the domain
}

export function GoogleSignInButton({ clientId, onCredential, onError, hostedDomain }: Props) {
  const holder = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  // always call the latest callbacks without re-drawing the button
  const latest = useRef({ onCredential, onError });
  useEffect(() => {
    latest.current = { onCredential, onError };
  });

  useEffect(() => {
    let cancelled = false;

    const draw = () => {
      const gsi = (window as any).google?.accounts?.id;
      if (cancelled || !gsi || !holder.current) return;
      gsi.initialize({
        client_id: clientId,
        callback: (resp: { credential?: string }) => {
          if (resp?.credential) latest.current.onCredential(resp.credential);
          else latest.current.onError?.("Google did not return a sign-in. Please try again.");
        },
        ...(hostedDomain ? { hd: hostedDomain } : {}),
        ux_mode: "popup",
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      holder.current.innerHTML = "";
      gsi.renderButton(holder.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "left",
        width: 300,
      });
      setReady(true);
    };

    if ((window as any).google?.accounts?.id) {
      draw();
      return () => {
        cancelled = true;
      };
    }

    let script = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = GSI_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    const onLoad = () => draw();
    const onFail = () => latest.current.onError?.("Couldn't load Google sign-in. Check your connection and try again.");
    script.addEventListener("load", onLoad);
    script.addEventListener("error", onFail);
    return () => {
      cancelled = true;
      script?.removeEventListener("load", onLoad);
      script?.removeEventListener("error", onFail);
    };
  }, [clientId, hostedDomain]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", minHeight: "44px" }}>
      <div ref={holder} />
      {!ready && (
        <span className="font-body" style={{ fontSize: "0.75rem", color: "var(--ink-soft)" }}>
          Loading Google sign-in…
        </span>
      )}
    </div>
  );
}
