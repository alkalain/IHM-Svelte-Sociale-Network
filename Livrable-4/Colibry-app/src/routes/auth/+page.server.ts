import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { APIError } from 'better-auth/api';
import { auth } from '#lib/server/auth.ts';
import { companies, teams } from '#lib/company.ts';
import { isValidMatricule } from '#lib/server/matricule.ts';
import type { StudentProfile, CompanyProfile } from '#lib/types.ts';

const parseEntry = (value: FormDataEntryValue | null): string =>
    value instanceof File ? '' : (value ?? '').trim();

export const load: PageServerLoad = ({ locals }) => {
    if (locals.user) {
        redirect(303, '/');
    }

    return {};
};

export const actions: Actions = {
    verifyMatricule: async ({ request }) => {
        const formData = await request.formData();
        if (!isValidMatricule(parseEntry(formData.get('companyId')))) {
            return fail(400, { message: 'Ce matricule n’est pas reconnu.' });
        }
        return { verified: true };
    },

    signInEmail: async ({ request }) => {
        const formData = await request.formData();
        const firstName = parseEntry(formData.get('firstName'));
        const lastName = parseEntry(formData.get('lastName'));

        try {
            await auth.api.signInEmail({
                body: {
                    email: parseEntry(formData.get('email')),
                    password: parseEntry(formData.get('password')),
                    callbackURL: '/'
                }
            });
        } catch (error) {
            if (error instanceof APIError) {
                return fail(400, { message: error.message || 'Échec de la connexion.' });
            }

            throw error;
        }

        redirect(303, '/');
    },

    signUpEmail: async ({ request }) => {
        const formData = await request.formData();

        const role = parseEntry(formData.get('role'));

        const firstName = parseEntry(formData.get('firstName'));
        const lastName = parseEntry(formData.get('lastName'));

        const email = parseEntry(formData.get('email')).toLowerCase();
        const name =
            role === 'student'
                ? `${firstName} ${lastName}`.trim()
                : email
                        .split('@')[0]
                        .split(/[._-]+/)
                        .filter(Boolean)
                        .map((part) => part[0].toUpperCase() + part.slice(1))
                        .join(' ');

        if (!name) {
            return fail(400, {
                message:
                    role === 'student'
                        ? 'Le prénom et le nom sont obligatoires.'
                        : 'Saisissez une adresse e-mail valide.'
            });
        }
        let profile: StudentProfile | CompanyProfile;

        if (role === 'student') {
            profile = {
                educationLevel: parseEntry(formData.get('educationLevel')),
                institution: parseEntry(formData.get('institution')),
                fieldOfStudy: parseEntry(formData.get('fieldOfStudy')),
                opportunityType: parseEntry(formData.get('opportunityType')),
                opportunityPeriod: parseEntry(formData.get('opportunityPeriod')),
                interests: parseEntry(formData.get('interests'))
                    .split(',')
                    .map((item) => item.trim())
                    .filter(Boolean),
                introduction: parseEntry(formData.get('introduction'))
            };

            const studentProfile = profile as StudentProfile;
            if (
                !studentProfile.educationLevel ||
                !studentProfile.institution ||
                !studentProfile.fieldOfStudy ||
                !studentProfile.opportunityType ||
                !studentProfile.opportunityPeriod ||
                !studentProfile.introduction
            ) {
                return fail(400, { message: 'Complétez les informations obligatoires du profil étudiant.' });
            }
        } else if (role === 'company') {
            const companyName = parseEntry(formData.get('companyName'));
            const companyId = parseEntry(formData.get('companyId'));
            const team = parseEntry(formData.get('team'));
            const invitedEmails = [
                ...new Set(
                    formData
                        .getAll('invite')
                        .map((value) => parseEntry(value).toLowerCase())
                        .filter((value) => value && value !== email)
                )
            ];

            if (!companies.includes(companyName)) {
                return fail(400, { message: 'Choisissez une entreprise dans la liste.' });
            }
            if (!isValidMatricule(companyId)) {
                return fail(400, { message: 'Ce matricule n’est pas reconnu.' });
            }
            if (!teams.includes(team)) {
                return fail(400, { message: 'Choisissez une équipe dans la liste.' });
            }
            if (invitedEmails.some((value) => !/^[^\s@]+@[^\s@]+$/.test(value))) {
                return fail(400, { message: 'Une adresse e-mail invitée est invalide.' });
            }

            profile = { companyName, companyId, team, invitedEmails };
        } else {
            return fail(400, { message: 'Choisissez un type de compte valide.' });
        }

        try {
            await auth.api.signUpEmail({
                body: {
                    name,
                    email,
                    password: parseEntry(formData.get('password')),
                    role,
                    profile: JSON.stringify(profile),
                    callbackURL: '/'
                }
            });
        } catch (error) {
            if (error instanceof APIError) {
                return fail(400, { message: error.message || 'Échec de la création du compte.' });
            }

            throw error;
        }

        redirect(303, '/');
    },

    signOut: async ({ request }) => {
        await auth.api.signOut({ headers: request.headers });
        redirect(303, '/auth');
    }
};