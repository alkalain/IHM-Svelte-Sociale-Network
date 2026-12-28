// Comptes de démonstration (un par persona). Lancer avec : npm run db:seed
// Relancer le script remet ces comptes dans leur état initial.
import { createClient } from '@libsql/client';
import { hashPassword } from 'better-auth/crypto';
import { randomUUID } from 'node:crypto';

const PASSWORD = '123456789';
const company = (team) => ({ companyName: 'Colibry', companyId: '123456', team, invitedEmails: [] });

const accounts = [
	{
		name: 'Osama Etudiant',
		email: 'osama@etudiant.test',
		role: 'student',
		profile: {
			educationLevel: 'Bac+5',
			institution: 'Université Grenoble Alpes',
			fieldOfStudy: 'Informatique',
			opportunityType: 'Stage',
			opportunityPeriod: 'Mars 2027',
			interests: ['Svelte', 'CSS', 'GitHub'],
			introduction: 'Étudiant en informatique, je veux montrer mes projets plutôt qu’un CV.'
		}
	},
	{ name: 'Élodie CM', email: 'elodie@colibry.test', role: 'company', profile: company('Community Manager') },
	{ name: 'Maeva RH', email: 'maeva@colibry.test', role: 'company', profile: company('Ressources Humaines') },
	{ name: 'Damien Dev', email: 'damien@colibry.test', role: 'company', profile: company('Développement') }
];

const db = createClient({ url: process.env.DATABASE_URL ?? 'file:local.db' });
const hash = await hashPassword(PASSWORD);

for (const { name, email, role, profile } of accounts) {
	const now = Date.now();
	const found = await db.execute({ sql: 'select id from user where email = ?', args: [email] });
	const id = found.rows[0]?.id ?? randomUUID();

	await db.batch(
		[
			{
				sql: `insert into user (id, name, email, email_verified, role, profile, created_at, updated_at)
					values (?, ?, ?, 1, ?, ?, ?, ?)
					on conflict(id) do update set name = excluded.name, role = excluded.role,
						profile = excluded.profile, updated_at = excluded.updated_at`,
				args: [id, name, email, role, JSON.stringify(profile), now, now]
			},
			{ sql: "delete from account where user_id = ? and provider_id = 'credential'", args: [id] },
			{
				sql: `insert into account (id, account_id, provider_id, user_id, password, created_at, updated_at)
					values (?, ?, 'credential', ?, ?, ?, ?)`,
				args: [randomUUID(), id, id, hash, now, now]
			}
		],
		'write'
	);
	console.log(`OK  ${email}  (mot de passe : ${PASSWORD})`);
}