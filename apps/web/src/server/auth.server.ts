import { APIError, betterAuth } from 'better-auth';
import { apiKey } from '@better-auth/api-key';
import { expo } from '@better-auth/expo';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { tanstackStartCookies } from 'better-auth/tanstack-start';
import { eq } from 'drizzle-orm';
import {
  accounts,
  apiKeys,
  connectionInvitations,
  sessions,
  users,
  verifications,
} from '@veles/db/schema';
import { db } from '@/server/db.server';
import { getServerEnv } from '@/server/env.server';
import { log } from '@/server/logger.server';

const env = getServerEnv();

export const auth = betterAuth({
  baseURL: env.appUrl,
  secret: env.betterAuthSecret,
  onAPIError: {
    errorURL: new URL('/auth/error', env.appUrl).toString(),
  },
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications,
      apikey: apiKeys,
    },
  }),
  // Google sign-in returns to the Android app through its own link scheme.
  trustedOrigins: ['veles://'],
  plugins: [
    expo(),
    // MCP credentials; feature consent is managed in Account (see docs/agent-integration.md).
    apiKey({
      defaultPrefix: 'vls_',
      requireName: true,
      keyExpiration: { defaultExpiresIn: null, disableCustomExpiresTime: true },
      rateLimit: { timeWindow: 60_000, maxRequests: 120 },
    }),
    tanstackStartCookies(),
  ],
  advanced: {
    useSecureCookies: env.isProduction,
  },
  account: {
    encryptOAuthTokens: true,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const normalizedEmail = user.email.toLowerCase();
          const isAllowedAdmin = env.allowedAuthEmails.some(
            (email) => email.toLowerCase() === normalizedEmail,
          );

          if (isAllowedAdmin) {
            return { data: user };
          }

          const invitations = await db
            .select({ id: connectionInvitations.id })
            .from(connectionInvitations)
            .where(eq(connectionInvitations.recipientEmail, normalizedEmail))
            .limit(1);

          if (invitations.length === 0) {
            throw new APIError('BAD_REQUEST', {
              message: 'This account needs a connection invitation to use Veles',
            });
          }

          return { data: user };
        },
        after: async (user) => {
          log.info('New user signed up', { userId: user.id });
        },
      },
    },
  },
  socialProviders:
    env.googleClientId && env.googleClientSecret
      ? {
          google: {
            clientId: env.googleClientId,
            clientSecret: env.googleClientSecret,
            prompt: 'select_account',
          },
        }
      : {},
  rateLimit: {
    enabled: true,
    // Better Auth defaults to 100 client requests per 60-second window.
    // window: 60,
    // max: 100,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
  },
});
