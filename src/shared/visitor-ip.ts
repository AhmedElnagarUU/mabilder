import { BlockList, isIP } from "node:net";

// Cloudflare's own addresses: https://www.cloudflare.com/ips/ (read 2026-12-31).
const CLOUDFLARE = [
  "173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18", "108.162.192.0/18",
  "190.93.240.0/20", "188.114.96.0/20", "197.234.240.0/22", "198.41.128.0/17", "162.158.0.0/15", "104.16.0.0/13",
  "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22",
  "2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32", "2405:8100::/32", "2a06:98c0::/29", "2c0f:f248::/32",
];

// BEHIND_CLOUDFLARE=no: nobody may come through Cloudflare, so its addresses are visitors like any other.
// Never an empty list: better-auth would then find no address at all in a list with an invented start.
export const TRUSTED_PROXIES = process.env.BEHIND_CLOUDFLARE?.trim().toLowerCase() === "no" ? ["127.0.0.1/32"] : CLOUDFLARE;

const proxies = new BlockList();

for (const range of TRUSTED_PROXIES) {
  const [address, bits] = range.split("/");
  proxies.addSubnet(address, Number(bits), family(address));
}

function family(address: string): "ipv4" | "ipv6" {
  return address.includes(":") ? "ipv6" : "ipv4";
}

// One IPv6 visitor usually owns a whole /64 and can change address at will, so it counts as one.
function toVisitor(address: string): string {
  if (family(address) === "ipv4") {
    return address;
  }

  const [start, end = []] = address.split("::").map((part) => part.split(":").filter(Boolean));
  const zeros = Array<string>(Math.max(0, 8 - start.length - end.length)).fill("0");
  const network = [...start, ...zeros, ...end].slice(0, 4).map((group) => parseInt(group, 16).toString(16));

  return `${network.join(":")}::/64`;
}

// Each proxy adds the address it saw at the end, so the start of the list can be made up by the visitor.
// The visitor is the last address that is not Cloudflare's.
export function visitorIp(headers: Headers): string {
  const chain = (headers.get("x-forwarded-for") ?? "").split(",").map((part) => part.trim().replace(/^::ffff:(?=\d+\.)/i, "")).filter(isIP);
  const visitor = [...chain].reverse().find((address) => !proxies.check(address, family(address)));

  const address = visitor ?? chain.at(-1);

  return address ? toVisitor(address) : headers.get("x-real-ip") ?? "unknown";
}
