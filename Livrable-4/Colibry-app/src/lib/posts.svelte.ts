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
}

const STORAGE_KEY = 'colibry_posts_v1';

const DEFAULT_USER = {
	id: 'etudiant-1',
	name: 'Camille Laurent',
	handle: '@camille.l',
	role: 'Étudiante en Informatique • L3'
};

const INITIAL_POSTS: Post[] = [
	{
		id: '1',
		type: 'article',
		title: 'Ce que j’ai appris en construisant mon premier prototype IHM',
		subtitle: 'Retour d’expérience sur la conception centrée utilisateur en 3 semaines',
		content:
			'Concevoir une interface avant de coder la base de données change complètement la façon de penser le produit...',
		tags: ['IHM', 'SvelteKit', 'Design'],
		author: DEFAULT_USER,
		createdAt: new Date().toISOString(),
		likes: 12
	}
];

function loadPosts(): Post[] {
	if (!browser) return INITIAL_POSTS;
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		return saved ? JSON.parse(saved) : INITIAL_POSTS;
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

	private save() {
		if (browser) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
		}
	}
}

export const postsStore = new PostsStore();