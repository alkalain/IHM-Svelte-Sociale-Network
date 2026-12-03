import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => ({
    authUser: locals.user
        ? {
                id: locals.user.id,
                email: locals.user.email,
                name: locals.user.name,
                role: locals.user.role,
                profile: locals.user.profile
            }
        : null
});