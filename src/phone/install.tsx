import {
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
} from "react";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../components/ui/dialog";
import { luminance } from "../palette";

type InstallEvent = Event & {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const platform =
  /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    ? "ios"
    : /Android/i.test(navigator.userAgent)
      ? "android"
      : null;
const standalone = matchMedia("(display-mode: standalone)");
const snoozeKey = "phone.installAfter";
const week = 7 * 24 * 60 * 60 * 1000;

export function isStandalone() {
  return (
    standalone.matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function useInstall(blocked: boolean) {
  const [installed, setInstalled] = useState(isStandalone);
  const [request, setRequest] = useState<InstallEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const available = !!platform && !installed;

  useLayoutEffect(() => {
    if (!available) return;
    function offered(event: Event) {
      event.preventDefault();
      setRequest(event as InstallEvent);
    }
    function complete() {
      setInstalled(true);
      setRequest(null);
      setOpen(false);
    }
    function modeChanged() {
      if (isStandalone()) complete();
    }
    if (platform === "android")
      window.addEventListener("beforeinstallprompt", offered);
    window.addEventListener("appinstalled", complete);
    standalone.addEventListener("change", modeChanged);
    return () => {
      window.removeEventListener("beforeinstallprompt", offered);
      window.removeEventListener("appinstalled", complete);
      standalone.removeEventListener("change", modeChanged);
    };
  }, [available]);

  useEffect(() => {
    if (!available || blocked || open || dismissed) return;
    let timer: number;
    const cancel = () => clearTimeout(timer);
    function schedule() {
      cancel();
      timer = window.setTimeout(() => {
        if (
          document.hidden ||
          isStandalone() ||
          document.activeElement?.matches(
            "input, textarea, [contenteditable]",
          ) ||
          document.querySelector(
            '[aria-modal="true"], .screen > [aria-busy="true"]',
          )
        )
          return;
        try {
          if (Number(localStorage.getItem(snoozeKey)) > Date.now()) return;
        } catch {
          // This visit still gets an in-memory dismissal.
        }
        setOpen(true);
      }, 4000);
    }
    window.addEventListener("pointerdown", cancel);
    window.addEventListener("pointerup", schedule);
    window.addEventListener("keyup", schedule);
    return () => {
      cancel();
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("pointerup", schedule);
      window.removeEventListener("keyup", schedule);
    };
  }, [available, blocked, open, dismissed]);

  function dismiss() {
    setOpen(false);
    setDismissed(true);
    try {
      localStorage.setItem(snoozeKey, String(Date.now() + week));
    } catch {
      // Storage may be unavailable in a private tab.
    }
  }

  async function install() {
    if (!request) return;
    // Chromium requires a user gesture and lets each event be used once.
    setRequest(null);
    dismiss();
    try {
      await request.prompt();
      if ((await request.userChoice).outcome === "accepted") setInstalled(true);
    } catch {
      // If the offer expired, show the manual steps instead.
      setOpen(true);
    }
  }

  return {
    available,
    open,
    show: () => setOpen(true),
    dismiss,
    install,
    native: !!request,
  };
}

export function InstallDialog({
  install,
  accent,
}: {
  install: ReturnType<typeof useInstall>;
  accent: string;
}) {
  if (!install.available) return null;
  return (
    <Dialog
      open={install.open}
      onOpenChange={(value) => {
        if (!value) install.dismiss();
      }}
    >
      <DialogContent
        className="max-w-sm p-5"
        style={
          {
            "--metro-accent": accent,
            "--metro-on-accent": luminance(accent) > 0.179 ? "#000" : "#fff",
          } as CSSProperties
        }
      >
        <DialogTitle className="text-[clamp(1.375rem,7.5vw,1.875rem)]">
          install Metro Phone
        </DialogTitle>
        <DialogDescription className="mb-5">
          Launch Metro Phone from your Home Screen without the browser toolbar.
        </DialogDescription>
        {!install.native && (
          <ol className="mb-6 list-decimal space-y-2 pl-5">
            {platform === "ios" ? (
              <>
                <li>
                  Open this page in Safari and tap <strong>Share</strong>.
                </li>
                <li>
                  Choose <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Turn on <strong>Open as Web App</strong> if shown, then tap{" "}
                  <strong>Add</strong>.
                </li>
              </>
            ) : (
              <>
                <li>
                  In Chrome, tap the <strong>⋮</strong> menu.
                </li>
                <li>
                  Choose <strong>Add to Home screen</strong>, then{" "}
                  <strong>Install</strong> if available.
                </li>
              </>
            )}
          </ol>
        )}
        <div className="flex gap-3">
          {install.native && (
            <Button
              className="flex-1"
              variant="accent"
              onClick={install.install}
            >
              install
            </Button>
          )}
          <DialogClose
            render={
              <Button
                className="flex-1"
                variant={install.native ? "default" : "accent"}
              />
            }
          >
            {install.native ? "not now" : "got it"}
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
