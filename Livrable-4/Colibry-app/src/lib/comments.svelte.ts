import { browser } from '$app/env';

export interface Comment {
	id: string;
	postId: string;
	parentId?: string;
	author: string;
	text: string;
	createdAt: string;
}

const STORAGE_KEY = 'colibry_comments_v1';

function loadComments(): Comment[] {
	if (!browser) return [];
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		return saved ? JSON.parse(saved) : [];
	} catch {
		return [];
	}
}

class CommentsStore {
	items = $state<Comment[]>(loadComments());

	forPost(postId: string) {
		return this.items.filter((comment) => comment.postId === postId);
	}

	topLevel(postId: string) {
		return this.items.filter((comment) => comment.postId === postId && !comment.parentId);
	}

	repliesOf(commentId: string) {
		return this.items.filter((comment) => comment.parentId === commentId);
	}

	add(postId: string, author: string, text: string, parentId?: string) {
		const comment: Comment = {
			id: crypto.randomUUID(),
			postId,
			parentId,
			author,
			text: text.trim(),
			createdAt: new Date().toISOString()
		};
		this.items = [...this.items, comment];
		this.save();
		return comment;
	}

	private save() {
		if (browser) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
		}
	}
}

export const commentsStore = new CommentsStore();