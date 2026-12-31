// The browser side of the pixels. Every call is safe when a platform's script is blocked.
import { pixelNames, type PixelName, type StorePixels } from "../../stores/marketing";
import { platformCalls, purchaseId, type EventContext, type StoreEvent } from "./events";
import { pixelSnippets } from "./snippets";

type Sender = (...args: unknown[]) => void;
type PixelWindow = {
  fbq?: Sender;
  ttq?: Record<string, Sender>;
  snaptr?: Sender;
  gtag?: Sender;
  clarity?: Sender;
};

const MAX_WAITING = 20;

const senders: Record<PixelName, (target: PixelWindow, args: unknown[]) => void> = {
  meta: (target, args) => target.fbq?.(...args),
  tiktok: (target, [method, ...args]) => target.ttq?.[String(method)]?.(...args),
  snapchat: (target, args) => target.snaptr?.(...args),
  ga4: (target, args) => target.gtag?.(...args),
  clarity: (target, args) => target.clarity?.(...args),
};

let context: EventContext | null = null;
let installed: PixelName[] = [];
const waiting: StoreEvent[] = [];
let lastPath: string | null = null;
const sentPurchases = new Set<string>();

// An order is counted once, also when its thank-you screen is drawn again or the page is reloaded.
function isNewPurchase(id: string): boolean {
  const key = `bochke:purchase:${id}`;

  if (sentPurchases.has(id)) {
    return false;
  }

  sentPurchases.add(id);

  try {
    if (window.localStorage.getItem(key)) {
      return false;
    }

    window.localStorage.setItem(key, "1");
  } catch {
    // Storage is blocked: the memory set above still covers this visit.
  }

  return true;
}

function send(event: StoreEvent, current: EventContext): void {
  if (event.name === "purchase" && !isNewPurchase(purchaseId(current.storeId, event.orderNumber))) {
    return;
  }

  const calls = platformCalls(event, current);

  for (const name of pixelNames) {
    const args = calls[name];

    if (args && installed.includes(name)) {
      try {
        senders[name](window as unknown as PixelWindow, args);
      } catch (error) {
        console.warn(error);
      }
    }
  }
}

// Events that arrive before the pixels are installed wait for them.
export function track(event: StoreEvent): void {
  if (context) {
    send(event, context);
  } else if (waiting.length < MAX_WAITING) {
    waiting.push(event);
  }
}

export function trackPageView(path: string): void {
  if (path !== lastPath) {
    lastPath = path;
    track({ name: "page_view" });
  }
}

function runScript(code: string): void {
  const script = document.createElement("script");
  script.text = code;
  document.head.appendChild(script);
}

export function installPixels(pixels: StorePixels, next: EventContext): void {
  if (context) {
    return;
  }

  for (const { name, code } of pixelSnippets(pixels)) {
    try {
      runScript(code);
      installed = [...installed, name];
    } catch (error) {
      console.warn(error);
    }
  }

  context = next;
  waiting.splice(0).forEach((event) => send(event, next));
}
