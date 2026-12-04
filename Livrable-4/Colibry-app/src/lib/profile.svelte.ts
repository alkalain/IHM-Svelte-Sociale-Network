import { browser } from '$app/environment';
import { postsStore } from './posts.svelte';

export interface ProfileLink {
	label: string;
	url: string;
}

export interface CvEntry {
	id: string;
	period: string;
	title: string;
	place: string;
	details: string;
}

export interface FeaturedProject {
	title: string;
	description: string;
	tags: string[];
}

export type PageBackground = 'cream' | 'dots' | 'grid' | 'tinted';
export type FontStyle = 'modern' | 'editorial' | 'tech';

export interface ProfileData {
	name: string;
	handle: string;
	role: string;
	location: string;
	bio: string;
	statusBadge: string;
	bannerPreset: string;
	bannerUrl: string;
	avatarUrl: string;
	accentColor: string;
	pageBackground: PageBackground;
	fontStyle: FontStyle;
	links: ProfileLink[];
	about: {
		imageUrl: string;
		content: string;
		featuredProject: FeaturedProject | null;
	};
	cv: {
		education: CvEntry[];
		experiences: CvEntry[];
		skills: string[];
	};
}

export const BANNER_PRESETS = [
	{ id: 'colibry', label: 'Colibry', classes: 'from-primary/85 via-secondary to-accent/70' },
	{ id: 'prune', label: 'Prune', classes: 'from-[#5e2750] via-[#7c3f6b] to-[#a86a92]' },
	{ id: 'sauge', label: 'Sauge', classes: 'from-[#2f4f4f] via-[#4a7066] to-[#87a896]' },
	{ id: 'sable', label: 'Sable', classes: 'from-[#8c5a3c] via-[#b88663] to-[#d9b89c]' },
	{ id: 'ardoise', label: 'Nuit', classes: 'from-[#1e293b] via-[#334155] to-[#64748b]' }
];

export const ACCENT_PRESETS = [
	{ label: 'Colibry', hex: 'var(--color-accent)' },
	{ label: 'Prune', hex: '#6d2856' },
	{ label: 'Sauge', hex: '#2f6f5e' },
	{ label: 'Terracotta', hex: '#b4533c' },
	{ label: 'Ardoise', hex: '#334155' }
];

export const BACKGROUND_PRESETS: { id: PageBackground; label: string }[] = [
	{ id: 'cream', label: 'Classique' },
	{ id: 'dots', label: 'Points' },
	{ id: 'grid', label: 'Carnet' },
	{ id: 'tinted', label: 'Teinté' }
];

export const FONT_PRESETS: { id: FontStyle; label: string; sample: string }[] = [
	{ id: 'modern', label: 'Moderne', sample: 'Aa' },
	{ id: 'editorial', label: 'Éditorial', sample: 'Aa' },
	{ id: 'tech', label: 'Tech', sample: 'Aa' }
];

export const STATUS_PRESETS = [
	'',
	'En recherche de stage',
	'Disponible pour alternance',
	'Ouverte aux projets',
	'En plein projet de fin d’études'
];

const STORAGE_KEY = 'colibry_profile_v3';

const DEFAULT_PROFILE: ProfileData = {
	name: postsStore.currentUser.name,
	handle: postsStore.currentUser.handle,
	role: postsStore.currentUser.role,
	location: 'Grenoble, France',
	bio: "Étudiante en informatique & design d'interfaces. Je documente mes projets web, mes trouvailles UX et mes notes de cours.",
	statusBadge: 'En recherche de stage',
	bannerPreset: 'colibry',
	bannerUrl: '',
	avatarUrl: '',
	accentColor: 'var(--color-accent)',
	pageBackground: 'cream',
	fontStyle: 'modern',
	links: [
		{ label: 'GitHub', url: 'https://github.com' },
		{ label: 'Portfolio', url: 'https://colibry.app' },
		{ label: 'LinkedIn', url: 'https://linkedin.com' }
	],
	about: {
		imageUrl: '',
		content:
			"# Concevoir des outils simples et utiles\n\nJe m'intéresse particulièrement à l'ergonomie web, au design éditorial et au développement front-end avec SvelteKit.\n\n## Ce que je partage ici\n• L'avancement de mes projets universitaires\n• Des retours d'expérience sur mes stages\n• Des ressources UX et front-end qui m'ont débloquée\n\n> Un bon outil s'efface devant ce que l'utilisateur veut créer.",
		featuredProject: {
			title: 'Projet en cours — Colibry',
			description:
				"Conception d'un réseau social étudiant orienté portfolio, notes courtes et articles de fond.",
			tags: ['SvelteKit', 'IHM', 'Tailwind']
		}
	},
	cv: {
		education: [
			{
				id: 'edu-1',
				period: '2024 — 2026',
				title: 'Master / Licence Informatique — Parcours IHM',
				place: 'Université Grenoble Alpes',
				details: 'Conception centrée utilisateur, développement web, bases de données.'
			},
			{
				id: 'edu-2',
				period: '2022 — 2024',
				title: 'BUT Informatique',
				place: 'IUT2 Grenoble',
				details: 'Algorithmique, génie logiciel et projets en équipe.'
			}
		],
		experiences: [
			{
				id: 'exp-1',
				period: 'Été 2025',
				title: 'Stagiaire Développeuse Front-End',
				place: 'Studio Numérique Alpin',
				details:
					"Refonte de l'espace utilisateur, mise en place de composants réutilisables et tests d'utilisabilité."
			},
			{
				id: 'exp-2',
				period: '2024 — 2025',
				title: 'Responsable Communication — BDE Info',
				place: 'Association étudiante',
				details: "Création de supports visuels et organisation d'ateliers découverte web."
			}
		],
		skills: ['SvelteKit', 'TypeScript', 'Tailwind CSS', 'Figma', 'SQL / Drizzle', 'Git']
	}
};

function loadProfile(): ProfileData {
	if (!browser) return structuredClone(DEFAULT_PROFILE);
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return structuredClone(DEFAULT_PROFILE);
		return { ...structuredClone(DEFAULT_PROFILE), ...JSON.parse(raw) };
	} catch {
		return structuredClone(DEFAULT_PROFILE);
	}
}

class ProfileStore {
	data = $state<ProfileData>(loadProfile());

	update(next: ProfileData) {
		this.data = next;
		postsStore.currentUser.name = next.name;
		postsStore.currentUser.role = next.role;
		if (browser) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify($state.snapshot(this.data)));
		}
	}
}

export const profileStore = new ProfileStore();