import { browser } from '$app/env';

export interface Comment {
	id: string;
	postId: string;
	parentId?: string;
	author: string;
	text: string;
	createdAt: string;
    likes?: string[];
	editedAt?: string;
	replyTo?: string;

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

	add(postId: string, author: string, text: string, parentId?: string, replyTo?: string) {
			const comment: Comment = {
			id: crypto.randomUUID(),
			postId,
			parentId,
			replyTo,
			author,
			text: text.trim(),
			createdAt: new Date().toISOString()
		};
		this.items = [...this.items, comment];
		this.save();
		return comment;
	}
        

	toggleLike(id: string, user: string) {
		this.items = this.items.map((c) => {
			if (c.id !== id) return c;
			const likes = c.likes ?? [];
			return {
				...c,
				likes: likes.includes(user) ? likes.filter((u) => u !== user) : [...likes, user]
			};
		});
		this.save();
	}

	remove(id: string) {
	// supprime le commentaire et ses réponses
	this.items = this.items.filter((c) => c.id !== id && c.parentId !== id);
	this.save();
    }

	private save() {
		if (browser) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
		}
	}
  	update(id: string, text: string) {
		this.items = this.items.map((c) =>
			c.id === id ? { ...c, text, editedAt: new Date().toISOString() } : c
		);
		this.save();
	}
}

export const commentsStore = new CommentsStore();

