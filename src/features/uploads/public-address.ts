// Which network addresses our server may open for a stranger: public ones only.
// Without this, a photo link could make the server read its own network.
import { BlockList, isIPv4, isIPv6 } from "node:net";

const closed = new BlockList();

const closedV4: [string, number][] = [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
];

closedV4.forEach(([network, prefix]) => closed.addSubnet(network, prefix, "ipv4"));

const publicV6 = new BlockList();
publicV6.addSubnet("2000::", 3, "ipv6");

// Inside the public range, but they lead to an IPv4 address or are for documents and tests.
const closedV6: [string, number][] = [["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["3fff::", 20]];

closedV6.forEach(([network, prefix]) => closed.addSubnet(network, prefix, "ipv6"));

export function isPublicAddress(address: string): boolean {
  if (isIPv4(address)) {
    return !closed.check(address, "ipv4");
  }

  return isIPv6(address) && publicV6.check(address, "ipv6") && !closed.check(address, "ipv6");
}
