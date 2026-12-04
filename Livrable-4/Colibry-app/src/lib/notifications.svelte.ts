import { browser } from '$app/environment';

export type NotificationType = 'like' | 'comment' | 'follow' | 'system';

export interface NotificationItem {
	id: string;
	type: NotificationType;
	actor?: {
		name: string;
		handle: string;
	};
	message: string;
	preview?: string;
	createdAt: string;
	read: boolean;
	link: string;
	followingBack?: boolean;
}

const STORAGE_KEY = 'colibry_notifications_v1';

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
	{
		id: 'notif-1',
		type: 'comment',
		actor: { name: 'Lina Moreau', handle: '@linam' },
		message: 'a commenté ton article « Concevoir un portfolio étudiant »',
		preview: 'Super clair ! J’aime beaucoup ton découpage entre About me, Blog et CV.',
		createdAt: 'Il y a 12 min',
		read: false,
		link: '/post'
	},
	{
		id: 'notif-2',
		type: 'follow',
		actor: { name: 'Théo Bernard', handle: '@theob_dev' },
		message: 'a commencé à te suivre',
		createdAt: 'Il y a 1 h',
		read: false,
		link: '/profile',
		followingBack: false
	},
	{
		id: 'notif-3',
		type: 'like',
		actor: { name: 'Camille Laurent', handle: '@camille.ux' },
		message: 'a aimé ta note rapide',
		preview: '« Premier prototype SvelteKit enfin en ligne pour le projet IHM ! »',
		createdAt: 'Il y a 3 h',
		read: false,
		link: '/profile'
	},
	{
		id: 'notif-4',
		type: 'follow',
		actor: { name: 'Yohan Petit', handle: '@yohanp' },
		message: 'a commencé à te suivre',
		createdAt: 'Hier',
		read: true,
		link: '/profile',
		followingBack: true
	},
	{
		id: 'notif-5',
		type: 'system',
		message: 'Bienvenue sur Colibry ! Pense à compléter ton onglet CV pour le rendre visible aux recruteurs.',
		createdAt: 'Il y a 2 jours',
		read: true,
		link: '/profile'
	}
];

function loadNotifications(): NotificationItem[] {
	if (!browser) return structuredClone(DEFAULT_NOTIFICATIONS);
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return structuredClone(DEFAULT_NOTIFICATIONS);
		return JSON.parse(raw);
	} catch {
		return structuredClone(DEFAULT_NOTIFICATIONS);
	}
}

class NotificationsStore {
	items = $state<NotificationItem[]>(loadNotifications());

	unreadCount = $derived(this.items.filter((n) => !n.read).length);

	private persist() {
		if (browser) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify($state.snapshot(this.items)));
		}
	}

	markAsRead(id: string) {
		const target = this.items.find((n) => n.id === id);
		if (target && !target.read) {
			target.read = true;
			this.persist();
		}
	}

	markAllAsRead() {
		for (const item of this.items) {
			item.read = true;
		}
		this.persist();
	}

	remove(id: string) {
		this.items = this.items.filter((n) => n.id !== id);
		this.persist();
	}

	toggleFollowBack(id: string) {
		const target = this.items.find((n) => n.id === id);
		if (target && target.type === 'follow') {
			target.followingBack = !target.followingBack;
			target.read = true;
			this.persist();
		}
	}

	resetDemo() {
		this.items = structuredClone(DEFAULT_NOTIFICATIONS);
		this.persist();
	}
}

export const notificationsStore = new NotificationsStore();