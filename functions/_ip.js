export function normalizeIP(ip) {
  const value = String(ip || '').trim().toLowerCase();
  const ipv4 = value.split('.');
  if (ipv4.length === 4 && ipv4.every(part => /^\d{1,3}$/.test(part) && Number(part) <= 255)) {
    return ipv4.map(Number).join('.');
  }
  if (!value.includes(':') || value.includes('%')) return '';
  try {
    const hostname = new URL(`http://[${value}]/`).hostname;
    return hostname.startsWith('[') && hostname.endsWith(']') ? hostname.slice(1, -1) : '';
  } catch {
    return '';
  }
}

export async function ipFingerprint(ip, secret) {
  const normalized = normalizeIP(ip);
  if (!normalized) throw new Error('Invalid IP address');
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(String(secret || '')),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(normalized));
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, '0')).join('');
}
