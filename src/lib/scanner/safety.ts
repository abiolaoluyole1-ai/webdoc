import { lookup } from "node:dns/promises";
import net from "node:net";

/** Blocks scans of private/internal addresses (SSRF protection). */
function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 10 || a === 127 || a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  const v = ip.toLowerCase();
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:127.") || v.startsWith("::ffff:10.") || v.startsWith("::ffff:192.168.");
}

export async function assertPublicUrl(raw: string): Promise<URL> {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new Error("That isn't a valid website address.");
  }
  if (!["http:", "https:"].includes(u.protocol)) throw new Error("Only http and https websites can be checked.");
  if (u.username || u.password) throw new Error("Addresses with login details can't be checked.");
  const host = u.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || !host.includes(".")) {
    throw new Error("That address isn't a public website.");
  }
  if (net.isIP(host) && isPrivateIp(host)) throw new Error("That address isn't a public website.");
  try {
    const addrs = await lookup(host, { all: true });
    if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error("private");
  } catch (e) {
    if ((e as Error).message === "private") throw new Error("That address isn't a public website.");
    throw new Error("We couldn't find that website. Check the address and try again.");
  }
  return u;
}
