import { browser } from '$app/environment';

export type PostType = 'note' | 'article';

export interface Post {
	id: string;
	type: PostType;
	title?: string;
	subtitle?: string;
	content: string;
	tags: string[];
	imageUrl?: string;
	linkUrl?: string;
	author: {
		id: string;
		name: string;
		handle: string;
		role: string;
	};
	createdAt: string;
	likes: number;
	likedBy?: string[];
}

const STORAGE_KEY = 'colibry_posts_v2';

const DEFAULT_USER = {
	id: 'etudiant-1',
	name: 'Camille Laurent',
	handle: '@camille.l',
	role: 'Étudiante en Informatique • L3'
};

const HOUR = 3_600_000;

const INITIAL_POSTS: Post[] = [
	{
		id: '1',
		type: 'article',
		title: 'Ce que j’ai appris en construisant mon premier prototype IHM',
		subtitle: 'Retour d’expérience sur la conception centrée utilisateur en 3 semaines',
		content:
			'Concevoir une interface avant de coder la base de données change complètement la façon de penser le produit. On repère beaucoup plus vite les écrans qui font doublon et les parcours trop longs.',
		tags: ['IHM', 'SvelteKit', 'Design'],
		author: DEFAULT_USER,
		createdAt: new Date(Date.now() - 2 * HOUR).toISOString(),
		likes: 12
	},
	{
		id: '2',
		type: 'note',
		content:
			'Premier prototype SvelteKit enfin en ligne pour le projet IHM ! On a séparé le profil entre About me, Blog et CV pour que ce soit plus lisible.',
		tags: ['Svelte5', 'Colibry'],
		author: DEFAULT_USER,
		createdAt: new Date(Date.now() - 5 * HOUR).toISOString(),
		likes: 7
	},
	{
		id: '3',
		type: 'article',
		title: 'Pourquoi j’ai refait mon portfolio en mode README',
		subtitle: 'Moins d’effets visuels, plus de projets concrets dès le premier écran',
		content:
			'Après trois retours de recruteurs en salon de stages, le même point revenait à chaque fois : ils veulent voir en 10 secondes ce qu’on a réellement construit, avec un lien vers le code ou une démo.',
		tags: ['Portfolio', 'Stage', 'UX'],
		linkUrl: 'https://github.com',
		author: {
			id: 'etudiant-2',
			name: 'Lina Moreau',
			handle: '@linam',
			role: 'Étudiante UX / Front-end • M1'
		},
		createdAt: new Date(Date.now() - 8 * HOUR).toISOString(),
		likes: 19
	},
	{
		id: '4',
		type: 'note',
		content:
			'Astuce Tailwind du soir : si une navbar en position fixed cache le haut de votre page, pensez à ajouter un padding-top sur le conteneur principal plutôt que de décaler chaque section à la main.',
		tags: ['TailwindCSS', 'DevWeb'],
		author: {
			id: 'etudiant-3',
			name: 'Théo Bernard',
			handle: '@theob_dev',
			role: 'Développeur Full-Stack • L3'
		},
		createdAt: new Date(Date.now() - 24 * HOUR).toISOString(),
		likes: 15
	},
	{
		id: '5',
		type: 'article',
		title: 'Préparer son stage de fin d’année : notre checklist en 4 étapes',
		subtitle: 'CV court, deux projets bien documentés et profil propre avant les entretiens',
		content:
			'Pas besoin d’avoir dix projets sur GitHub : deux projets propres avec un README clair, des captures d’écran et une explication de votre rôle dans l’équipe suffisent largement pour lancer la discussion.',
		tags: ['Carrière', 'Stage', 'Conseils'],
		author: {
			id: 'etudiant-4',
			name: 'Yohan Petit',
			handle: '@yohanp',
			role: 'Étudiant Data & Web • M1'
		},
		createdAt: new Date(Date.now() - 36 * HOUR).toISOString(),
		likes: 23
	}
];

function loadPosts(): Post[] {
	if (!browser) return INITIAL_POSTS;
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (!saved) return INITIAL_POSTS;
		const parsed = JSON.parse(saved);
		return parsed.length > 0 ? parsed : INITIAL_POSTS;
	} catch {
		return INITIAL_POSTS;
	}
}

class PostsStore {
	items = $state<Post[]>(loadPosts());
	currentUser = $state(DEFAULT_USER);

	toast = $state<{ message: string; variant: 'success' | 'info' } | null>(null);
	private toastTimer: ReturnType<typeof setTimeout> | null = null;

	notify(message: string, variant: 'success' | 'info' = 'success') {
		this.toast = { message, variant };
		if (this.toastTimer) clearTimeout(this.toastTimer);
		this.toastTimer = setTimeout(() => {
			this.toast = null;
		}, 3000);
	}

	addPost(data: {
		type: PostType;
		title?: string;
		subtitle?: string;
		content: string;
		tags?: string[];
		imageUrl?: string;
		linkUrl?: string;
	}) {
		const newPost: Post = {
			id: crypto.randomUUID(),
			type: data.type,
			title: data.title?.trim() || undefined,
			subtitle: data.subtitle?.trim() || undefined,
			content: data.content.trim(),
			tags: data.tags ?? [],
			imageUrl: data.imageUrl?.trim() || undefined,
			linkUrl: data.linkUrl?.trim() || undefined,
			author: this.currentUser,
			createdAt: new Date().toISOString(),
			likes: 0
		};

		this.items = [newPost, ...this.items];
		this.save();
		return newPost;
	}
    
    	toggleLike(id: string, userId: string) {
		this.items = this.items.map((p) => {
			if (p.id !== id) return p;
			const likedBy = p.likedBy ?? [];
			const already = likedBy.includes(userId);
			return {
				...p,
				likedBy: already ? likedBy.filter((u) => u !== userId) : [...likedBy, userId],
				likes: p.likes + (already ? -1 : 1)
			};
		});
		this.save();
	}


	private save() {
		if (browser) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify($state.snapshot(this.items)));
		}
	}
}

export const postsStore = new PostsStore();