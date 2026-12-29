import type { IncomingMessage } from 'node:http';
import os from 'node:os';

export function normalizeIp(raw?: string | null): string {
  if (!raw) return '';
  let ip = raw.trim();
  if (ip.startsWith('[') && ip.endsWith(']')) {
    ip = ip.slice(1, -1);
  }
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }
  // Strip IPv6 zone index like fe80::1%eth0
  const percentIdx = ip.indexOf('%');
  if (percentIdx !== -1) {
    ip = ip.slice(0, percentIdx);
  }
  return ip.toLowerCase();
}

/**
 * Strictly checks whether an IP address belongs to loopback or a private LAN subnet:
 * - IPv4 loopback: 127.0.0.0/8
 * - RFC1918 private IPv4: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16
 * - Link-local IPv4: 169.254.0.0/16
 * - IPv6 loopback (::1), ULA (fc00::/7), link-local (fe80::/10)
 */
export function isLanAddress(rawIp?: string | null): boolean {
  const ip = normalizeIp(rawIp);
  if (!ip) return false;

  if (ip === '::1' || ip === 'localhost') return true;
  if (ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80:')) return true;

  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;

  const [a, b] = nums as [number, number, number, number];
  if (a === 127) return true;
  if (a === 10) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 169 && b === 254) return true;

  return false;
}

/**
 * Reads the remote client IP directly from the TCP socket (ignoring spoofable X-Forwarded-For).
 * In automated tests only (`CSMJ_ALLOW_TEST_IP_HEADER=1`), allows `x-test-client-ip`.
 */
export function getRequestClientIp(req: IncomingMessage): string {
  if (process.env.CSMJ_ALLOW_TEST_IP_HEADER === '1') {
    const headerIp = req.headers['x-test-client-ip'];
    if (typeof headerIp === 'string' && headerIp.trim()) {
      return normalizeIp(headerIp);
    }
  }
  return normalizeIp(req.socket.remoteAddress ?? '');
}

/**
 * Returns local non-internal IPv4 addresses sorted with common Wi-Fi LAN ranges first.
 */
export function getLocalLanIpv4List(): string[] {
  const ifaces = os.networkInterfaces();
  const ips: string[] = [];

  for (const entries of Object.values(ifaces)) {
    if (!entries) continue;
    for (const entry of entries) {
      if (entry.family === 'IPv4' && !entry.internal && isLanAddress(entry.address)) {
        ips.push(entry.address);
      }
    }
  }

  return ips.sort((a, b) => {
    const score = (ip: string) =>
      ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2;
    return score(a) - score(b);
  });
}
