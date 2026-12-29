import { json } from './_shared.js';

const KEYS = ['tiktok', 'youtube', 'telegram', 'brand_color', 'accent_color', 'site_title', 'site_tagline', 'footer_text', 'show_series', 'show_genres', 'show_continue', 'show_watchlist', 'allow_comments', 'allow_ratings', 'download_gate_enabled', 'download_gate_channel', 'download_gate_url'];

export async function onRequestGet({ env }) {
  const r = await env.DB.prepare('SELECT key,value FROM site_settings').all();
  const map = Object.fromEntries((r.results || []).map(x => [x.key, x.value]));
  return json(Object.fromEntries(KEYS.map(k => [k, map[k] || ''])));
}
