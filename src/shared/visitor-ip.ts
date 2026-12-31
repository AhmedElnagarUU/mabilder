import { BlockList, isIP } from "node:net";

// Cloudflare's own addresses: https://www.cloudflare.com/ips/ (read 2026-12-31).
export const TRUSTED_PROXIES = [
  "173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18", "108.162.192.0/18",
  "190.93.240.0/20", "188.114.96.0/20", "197.234.240.0/22", "198.41.128.0/17", "162.158.0.0/15", "104.16.0.0/13",
  "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22",
  "2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32", "2405:8100::/32", "2a06:98c0::/29", "2c0f:f248::/32",
];

const proxies = new BlockList();

for (const range of TRUSTED_PROXIES) {
  const [address, bits] = range.split("/");
  proxies.addSubnet(address, Number(bits), family(address));
}

function family(address: string): "ipv4" | "ipv6" {
  return address.includes(":") ? "ipv6" : "ipv4";
}

// Each proxy adds the address it saw at the end, so the start of the list can be made up by the visitor.
// The visitor is the last address that is not Cloudflare's.
export function visitorIp(headers: Headers): string {
  const chain = (headers.get("x-forwarded-for") ?? "").split(",").map((part) => part.trim()).filter(isIP);
  const visitor = [...chain].reverse().find((address) => !proxies.check(address, family(address)));

  return visitor ?? chain[0] ?? headers.get("x-real-ip") ?? "unknown";
}
