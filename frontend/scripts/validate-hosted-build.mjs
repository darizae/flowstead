// Fail closed if public hosted configuration is missing or looks privileged.
import { Buffer } from 'node:buffer';
const fail = (message) => { throw new Error(message); };
const api = process.env.VITE_API_URL;
if (api !== 'https://api.flowstead.darizae.dev/api/v1') fail('Unexpected hosted API origin');
let supabase;
try { supabase = new URL(process.env.VITE_SUPABASE_URL || ''); } catch { fail('Invalid Supabase public URL'); }
if (supabase.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/.test(supabase.hostname) || supabase.username || supabase.password || supabase.port || supabase.pathname !== '/' || supabase.search || supabase.hash) fail('Unexpected Supabase public URL');
const key = process.env.VITE_SUPABASE_ANON_KEY || '';
if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) process.exit(0);
try {
  const parts = key.split('.');
  if (parts.length !== 3 || !parts.every(part => /^[A-Za-z0-9_-]+$/.test(part))) fail('Invalid JWT');
  const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  if (claims.role !== 'anon') fail('Not an anonymous key');
  if (claims.ref && claims.ref !== supabase.hostname.split('.')[0]) fail('Mismatched Supabase project');
} catch { fail('Expected only a public Supabase publishable or legacy anon key'); }
