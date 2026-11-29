"use client";

import { Download, EllipsisVertical, Globe, SquarePlus } from "lucide-react";
import { useSyncExternalStore } from "react";
import { clearStoredPrompt } from "@/components/brand/InstallPrompt";

interface DeferredPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type InstallWindow = Window & { __installPrompt?: DeferredPrompt };

const CHANGE = "install-prompt-change";

/** InstallPrompt.tsx stores Chrome's deferred `beforeinstallprompt` on window.__installPrompt. */
function subscribe(cb: () => void) {
  // Defer so InstallPrompt's own listener has stored the event before we read it.
  const later = () => setTimeout(cb, 0);
  window.addEventListener("beforeinstallprompt", later);
  window.addEventListener("appinstalled", later);
  window.addEventListener(CHANGE, cb);
  return () => {
    window.removeEventListener("beforeinstallprompt", later);
    window.removeEventListener("appinstalled", later);
    window.removeEventListener(CHANGE, cb);
  };
}

const hasPrompt = () => !!(window as InstallWindow).__installPrompt;

/**
 * Secondary Android route: install the PWA from Chrome. Uses the native prompt when Chrome offered one,
 * otherwise shows the manual menu steps.
 */
export function ChromeInstall() {
  const available = useSyncExternalStore(subscribe, hasPrompt, () => false);

  async function install() {
    const p = (window as InstallWindow).__installPrompt;
    if (!p) return;
    try {
      await p.prompt();
      await p.userChoice.catch(() => undefined);
    } catch {
      /* already used: clearing below switches this block to the manual steps */
    } finally {
      clearStoredPrompt();
    }
  }

  return (
    <div>
      <h3 className="flex items-center gap-2 text-base font-bold">
        <Globe className="size-4 text-fg-muted" aria-hidden />
        نصب از مرورگر Chrome
      </h3>
      {available ? (
        <>
          <p className="mt-1.5 text-sm leading-7 text-fg-muted">مرورگر شما نصب مستقیم را پشتیبانی می‌کند.</p>
          <button
            type="button"
            onClick={install}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-bg/40 px-5 py-3 text-sm font-bold transition hover:border-fg/30 active:scale-[0.98] light:bg-white"
          >
            <Download className="size-4" aria-hidden />
            نصب از مرورگر Chrome
          </button>
        </>
      ) : (
        <ol className="mt-3 space-y-2.5 text-sm leading-7 text-fg-muted">
          <Step n="۱">این صفحه را در مرورگر Chrome باز کنید.</Step>
          <Step n="۲">
            منوی <EllipsisVertical className="inline size-4 align-[-3px] text-fg" aria-label="سه‌نقطه" /> بالای صفحه را بزنید.
          </Step>
          <Step n="۳">
            <SquarePlus className="inline size-4 align-[-3px] text-fg" aria-hidden /> «افزودن به صفحه اصلی» یا{" "}
            <span dir="ltr" className="font-semibold text-fg">
              Install app
            </span>{" "}
            را انتخاب کنید و «نصب» را تأیید کنید.
          </Step>
        </ol>
      )}
    </div>
  );
}

function Step({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-line text-xs font-bold text-fg">
        {n}
      </span>
      <span>{children}</span>
    </li>
  );
}
