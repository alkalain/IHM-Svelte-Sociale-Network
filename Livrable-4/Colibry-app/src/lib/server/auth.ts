import { ORIGIN, BETTER_AUTH_SECRET } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/server/db/index.ts';
export const auth = betterAuth({
    baseURL: ORIGIN,
    secret: BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: 'sqlite' }),
    emailAndPassword: { enabled: true },

    user: {
        additionalFields: {
            role: {
                type: 'string',
                required: false,
                input: true
            },
            profile: {
                type: 'string',
                required: false,
                input: true
            }
        }
    },

    plugins: [sveltekitCookies(getRequestEvent)]
});