// Prints a sign-in cookie for the local web server, for the user from `pnpm db:reset`.
// The app needs it because Google sign-in does not work in an emulator without a Google account.
import { createHmac, randomBytes } from 'node:crypto';
import { Client } from 'pg';

const { BETTER_AUTH_SECRET, DATABASE_URL } = process.env;
if (!BETTER_AUTH_SECRET || !DATABASE_URL) throw new Error('Set up .env first.');
if (new URL(DATABASE_URL).pathname !== '/veles_dev') throw new Error('Only for veles_dev.');

const client = new Client({ connectionString: DATABASE_URL });
const id = 'dev-emulator';
await client.connect();
await client.query(
  `insert into session (id, token, user_id, expires_at)
   select $1, $2, id, now() + interval '30 days' from "user" where email = 'dev-user@example.test'
   on conflict (id) do update set expires_at = excluded.expires_at`,
  [id, randomBytes(24).toString('base64url')],
);
const { rows } = await client.query<{ token: string }>('select token from session where id = $1', [
  id,
]);
await client.end();
const token = rows[0]?.token;
if (token === undefined) throw new Error('No development user. Run `pnpm db:reset`.');

const signature = createHmac('sha256', BETTER_AUTH_SECRET).update(token).digest('base64');
console.log(`better-auth.session_token=${encodeURIComponent(`${token}.${signature}`)}`);
