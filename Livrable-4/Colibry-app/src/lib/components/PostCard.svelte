<script lang="ts">
	import { postsStore } from '#lib/posts.svelte';
	import { commentsStore } from '#lib/comments.svelte.ts';

	interface PostItem {
		id: string;
		type: 'note' | 'article';
		title?: string;
		subtitle?: string;
		content: string;
		tags?: string[];
		imageUrl?: string;
		linkUrl?: string;
		createdAt?: string;
		likes?: number;
		likedBy?: string[];
		author?: {
			name: string;
			handle: string;
			role?: string;
		};
	}

	let { post }: { post: PostItem } = $props();

	let liked = $derived((post.likedBy ?? []).includes(postsStore.currentUser.id));
	let likeCount = $derived(post.likes ?? 0);
	let expanded = $state(false);

	let authorName = $derived(post.author?.name ?? postsStore.currentUser.name);
	let authorHandle = $derived(post.author?.handle ?? postsStore.currentUser.handle);
	let isLongArticle = $derived(post.type === 'article' && post.content.length > 260);

	function toggleLike() {
		postsStore.toggleLike(post.id, postsStore.currentUser.id);
	}

	function formatDate(iso?: string) {
		if (!iso) return "À l'instant";
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return iso;
		return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
	}
</script>

<article class="relative rounded-xl border border-border bg-surface p-5 transition hover:border-secondary">	<!-- En-tête auteur + type -->
	<div class="mb-3 flex items-center justify-between gap-3">
		<div class="flex items-center gap-2.5">
			<div
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-xs font-bold text-text"
			>
				{authorName.slice(0, 2).toUpperCase()}
			</div>
			<div class="leading-tight">
				<div class="flex items-center gap-1.5">
					<span class="text-sm font-bold text-text">{authorName}</span>
					<span class="text-xs text-text-muted">{authorHandle}</span>
				</div>
				<span class="text-xs text-text-muted">{formatDate(post.createdAt)}</span>
			</div>
		</div>

		<span
			class="rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide {post.type ===
			'article'
				? 'border-primary/30 text-primary'
				: 'border-border text-text-muted'}"
		>
			{post.type === 'article' ? 'Article' : 'Note'}
		</span>
	</div>

	<!-- Contenu Article -->
	{#if post.type === 'article'}
		<div class="space-y-2.5">
			{#if post.imageUrl}
				<img
					src={post.imageUrl}
					alt={post.title ?? "Illustration de l'article"}
					class="max-h-64 w-full rounded-lg border border-border object-cover"
				/>
			{/if}

			{#if post.title}
	            <h3 class="text-xl font-bold leading-snug text-text">
		         <a href="/post/{post.id}" class="after:absolute after:inset-0">{post.title}</a>
	           </h3>
            {/if}

			{#if post.subtitle}
				<p class="text-sm text-text-muted">{post.subtitle}</p>
			{/if}

			<p class="whitespace-pre-line text-sm leading-relaxed text-text/90">
				{isLongArticle && !expanded ? post.content.slice(0, 260) + '…' : post.content}
			</p>

			{#if isLongArticle}
				<button
					type="button"
					onclick={() => (expanded = !expanded)}
					class="text-xs font-bold text-accent underline-offset-2 hover:underline"
				>
					{expanded ? 'Réduire' : 'Lire la suite'}
				</button>
			{/if}

			{#if post.tags && post.tags.length > 0}
				<div class="flex flex-wrap gap-1.5 pt-1">
					{#each post.tags as tag}
						<span class="rounded-md border border-accent/30 px-2 py-0.5 text-xs font-bold text-accent">
							#{tag}
						</span>
					{/each}
				</div>
			{/if}
		</div>
	{:else}
		<!-- Contenu Note rapide -->
		<a href="/post/{post.id}"
			aria-label="Ouvrir la note de {authorName}"
			class="absolute inset-0 rounded-xl"
		></a>
		<div class="space-y-3">
			<p class="whitespace-pre-line text-sm leading-relaxed text-text">{post.content}</p>

			{#if post.imageUrl}
				<img src={post.imageUrl}
					alt="Image jointe"
					class="max-h-72 w-full rounded-lg border border-border object-cover"
				/>
			{/if}

			{#if post.linkUrl}
				<a
					href={post.linkUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="relative z-10 block truncate rounded-lg border border-accent/30 bg-background px-3 py-2 text-xs font-bold text-accent transition hover:border-accent"				>
					↗ {post.linkUrl}
				</a>
			{/if}
		</div>
	{/if}

	<!-- Barre d'actions -->
<div class="mt-4 flex items-center gap-4 border-t border-border/70 pt-3 text-xs text-text-muted">
	<button
		type="button"
		onclick={toggleLike}
		aria-label={liked ? 'Retirer le like' : 'Aimer ce post'}
		title={liked ? 'Retirer le like' : "J'aime"}
		aria-pressed={liked}
		class="relative z-10 inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition hover:bg-primary/10 hover:text-primary {liked
			? 'text-primary'
			: ''}"
	>
		<svg
			viewBox="0 0 24 24"
			fill={liked ? 'currentColor' : 'none'}
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			class="size-4"
			aria-hidden="true"
		>
			<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
		</svg>
		{likeCount}
	</button>

	<a
		href="/post/{post.id}"
		title="Commentaires"
		aria-label="Voir les commentaires"
		class="relative z-10 inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition hover:bg-accent/10 hover:text-accent">
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			class="size-4"
			aria-hidden="true"
		>
			<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 20l1.1-4.9A8.4 8.4 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z" />
		</svg>
		{commentsStore.forPost(post.id).length}
	</a>
</div>
</article>