import { BlockList, isIP } from "node:net";

// TRUSTED_PROXIES: comma-separated IPs or CIDR ranges of the proxies in front of the app.
export function readTrustedProxies(): string[] {
  return (process.env.TRUSTED_PROXIES ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => isIP(entry.split("/")[0]) !== 0);
}

function ipFamily(ip: string): "ipv4" | "ipv6" {
  return isIP(ip) === 6 ? "ipv6" : "ipv4";
}

function buildBlockList(entries: string[]): BlockList {
  const list = new BlockList();

  for (const entry of entries) {
    const [ip, prefix] = entry.split("/");

    if (prefix === undefined) {
      list.addAddress(ip, ipFamily(ip));
    } else {
      list.addSubnet(ip, Number(prefix), ipFamily(ip));
    }
  }

  return list;
}

// One IPv6 visitor usually owns a whole /64 and can change address at will, so it counts as one client.
function toClient(ip: string): string {
  if (ipFamily(ip) === "ipv4") {
    return ip;
  }

  const [head, tail = []] = ip.split("::").map((part) => part.split(":").filter(Boolean));
  const zeros = Array<string>(Math.max(0, 8 - head.length - tail.length)).fill("0");
  const network = [...head, ...zeros, ...tail].slice(0, 4).map((group) => parseInt(group, 16).toString(16));

  return `${network.join(":")}::/64`;
}

// Each proxy appends the address it saw, so only the right end of X-Forwarded-For can be trusted:
// a visitor can write anything on the left. Our own proxies are skipped from the right.
export function clientIp(headers: Headers, trustedProxies: string[] = readTrustedProxies()): string {
  const hops = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((hop) => hop.trim().replace(/^::ffff:/i, ""))
    .filter((hop) => isIP(hop) !== 0);
  const trusted = buildBlockList(trustedProxies);

  const client = hops.reverse().find((hop) => !trusted.check(hop, ipFamily(hop)));

  return client ? toClient(client) : "unknown";
}
