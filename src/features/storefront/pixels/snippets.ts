// The platforms' official loader snippets. An id reaches a script only when it matches its pattern.
import { pixelNames, pixelPatterns, type PixelName, type StorePixels } from "../../stores/marketing";

const lineSeparators = new RegExp("[" + String.fromCharCode(0x2028, 0x2029) + "]", "g");

// A double-quoted JS string literal that is safe inside a script.
export function escapeJsString(value: string): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(lineSeparators, (char) => "\\u" + char.charCodeAt(0).toString(16));
}

// Meta's own history tracking and automatic button collection are off: the store sends its events itself.
function meta(id: string): string {
  return `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq.disablePushState = true;
fbq('set', 'autoConfig', false, ${id});
fbq('init', ${id});`;
}

function tiktok(id: string): string {
  return `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
ttq.load(${id});
ttq.page();
}(window,document,'ttq');`;
}

function snapchat(id: string): string {
  return `(function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function(){a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};a.queue=[];var s='script';var r=t.createElement(s);r.async=!0;r.src=n;var u=t.getElementsByTagName(s)[0];u.parentNode.insertBefore(r,u);})(window,document,'https://sc-static.net/scevent.min.js');
snaptr('init', ${id}, {});`;
}

function ga4(id: string): string {
  return `(function(d){var s=d.createElement('script');s.async=!0;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(${id});d.head.appendChild(s);})(document);
window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};
gtag('js', new Date());
gtag('config', ${id});`;
}

function clarity(id: string): string {
  return `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${id});`;
}

const loaders: Record<PixelName, (quotedId: string) => string> = { meta, tiktok, snapchat, ga4, clarity };

export function pixelSnippets(pixels: StorePixels): { name: PixelName; code: string }[] {
  return pixelNames.flatMap((name) => {
    const id = pixels[name];
    return id && pixelPatterns[name].test(id) ? [{ name, code: loaders[name](escapeJsString(id)) }] : [];
  });
}
