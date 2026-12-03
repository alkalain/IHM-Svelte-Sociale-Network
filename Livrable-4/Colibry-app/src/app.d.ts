import type { User, Session } from 'better-auth';
import type { auth } from '#lib/server/auth.ts';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
type BetterAuthSession = typeof auth.$Infer.Session;

declare global {
    namespace App {
        interface Locals {
            user?: BetterAuthSession['user'];
            session?: BetterAuthSession['session'];
        }
    }
}

export {};
