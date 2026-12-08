import { useEffect, useRef, useState } from "react";
import { SQUARE_APP_ID, SQUARE_LOCATION_ID, SQUARE_SDK_URL } from "./square-config";

declare global {
  interface Window {
    Square?: {
      payments(appId: string, locationId: string): {
        card(): Promise<SquareCard>;
      };
    };
  }
}

interface SquareCard {
  attach(selector: string | HTMLElement): Promise<void>;
  tokenize(): Promise<{ status: string; token?: string; errors?: unknown }>;
  destroy(): Promise<void>;
}

let sdkPromise: Promise<void> | null = null;
function loadSquareSdk(): Promise<void> {
  if (sdkPromise) return sdkPromise;
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.Square) return Promise.resolve();
  sdkPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SQUARE_SDK_URL;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      sdkPromise = null;
      reject(new Error("Failed to load Square SDK"));
    };
    document.head.appendChild(s);
  });
  return sdkPromise;
}

export function useSquareCard(containerId: string, skip = false) {
  const cardRef = useRef<SquareCard | null>(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (skip) return;
    let cancelled = false;
    (async () => {
      try {
        await loadSquareSdk();
        if (cancelled || !window.Square) return;
        const payments = window.Square.payments(SQUARE_APP_ID, SQUARE_LOCATION_ID);
        const card = await payments.card();
        if (cancelled) return;
        await card.attach(`#${containerId}`);
        cardRef.current = card;
        setReady(true);
      } catch (e: unknown) {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "Square SDK error");
      }
    })();
    return () => {
      cancelled = true;
      cardRef.current?.destroy().catch(() => {});
      cardRef.current = null;
    };
  }, [containerId, skip]);

  async function tokenize(): Promise<string> {
    if (!cardRef.current) throw new Error("Card not ready");
    const result = await cardRef.current.tokenize();
    if (result.status !== "OK" || !result.token) {
      throw new Error("Card tokenization failed");
    }
    return result.token;
  }

  return { ready, loadError, tokenize };
}
