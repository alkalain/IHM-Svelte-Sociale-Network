<script lang="ts">
	import { page } from '$app/state';
	import { postsStore } from '#lib/posts.svelte.ts';
	import { commentsStore } from '#lib/comments.svelte.ts';

	const post = $derived(postsStore.items.find((p) => p.id === page.params.id));
	const comments = $derived(commentsStore.topLevel(page.params.id ?? ''));
	const total = $derived(commentsStore.forPost(page.params.id ?? '').length);

	let texte = $state('');
	let ouvert = $state<string | null>(null);
	let reponse = $state('');

	const commentOuvert = $derived(comments.find((c) => c.id === ouvert));
	const reponsesOuvert = $derived(ouvert ? commentsStore.repliesOf(ouvert) : []);

	function formatDate(iso: string) {
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return iso;
		return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
	}

	function commenter(event: SubmitEvent) {
		event.preventDefault();
		if (!post || !texte.trim()) return;
		commentsStore.add(post.id, postsStore.currentUser.name, texte);
		texte = '';
	}

	function repondre(event: SubmitEvent) {
		event.preventDefault();
		if (!post || !ouvert || !reponse.trim()) return;
		commentsStore.add(post.id, postsStore.currentUser.name, reponse, ouvert);
		reponse = '';
	}

	function fermer() {
		ouvert = null;
		reponse = '';
	}
</script>

<main class="mx-auto max-w-2xl p-4">
	<a href="/" class="text-sm font-semibold text-accent">← Retour au fil</a>

	{#if post}
		<article class="mt-4 rounded-2xl border border-border bg-surface p-6">
			<header class="mb-4 flex items-center gap-3">
				<div
					class="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background text-xs font-bold"
				>
					{post.author.name.slice(0, 2).toUpperCase()}
				</div>
				<div class="leading-tight">
					<p class="font-bold">
						{post.author.name}
						<span class="text-sm font-normal text-text-muted">{post.author.handle}</span>
					</p>
					<p class="text-xs text-text-muted">{formatDate(post.createdAt)}</p>
				</div>
			</header>

			{#if post.title}
				<h1 class="text-2xl font-bold leading-snug">{post.title}</h1>
			{/if}
			{#if post.subtitle}
				<p class="mt-1 text-text-muted">{post.subtitle}</p>
			{/if}

			{#if post.imageUrl}
				<img
					src={post.imageUrl}
					alt={post.title ?? 'Image du post'}
					class="mt-4 max-h-96 w-full rounded-lg border border-border object-cover"
				/>
			{/if}

			<p class="mt-4 whitespace-pre-line leading-relaxed">{post.content}</p>

			{#if post.tags.length > 0}
				<ul class="mt-4 flex flex-wrap gap-2">
					{#each post.tags as tag}
						<li class="rounded-md border border-accent/30 px-2 py-0.5 text-xs font-bold text-accent">
							#{tag}
						</li>
					{/each}
				</ul>
			{/if}

			{#if post.linkUrl}
				<a
					href={post.linkUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="mt-4 block truncate rounded-lg border border-accent/30 bg-background px-3 py-2 text-sm font-bold text-accent"
				>
					↗ {post.linkUrl}
				</a>
			{/if}
		</article>

		<section class="mt-6">
			<h2 class="mb-3 font-bold">Commentaires ({total})</h2>

			<form onsubmit={commenter} class="mb-4 flex gap-2">
				<input
					bind:value={texte}
					placeholder="Écrire un commentaire…"
					aria-label="Écrire un commentaire"
					class="flex-1 rounded-full border-border bg-surface px-4 py-2 text-sm"
				/>
				<button type="submit" class="rounded-full bg-accent px-4 py-2 text-sm font-bold text-white">
					Commenter
				</button>
			</form>

			{#each comments as comment (comment.id)}
				<div class="mb-3 rounded-xl border border-border bg-surface p-3">
					<p class="text-sm font-bold">{comment.author}</p>
					<p class="text-sm">{comment.text}</p>
					<span class="mt-2 inline-flex items-center gap-1.5 text-xs text-text-muted">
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
                        {commentsStore.repliesOf(comment.id).length}
                    </span>  
				</div>
			{:else}
				<p class="text-sm text-text-muted">Aucun commentaire pour l’instant.</p>
			{/each}
		</section>

		{#if commentOuvert}
			<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
				<button
					type="button"
					aria-label="Fermer"
					onclick={fermer}
					class="absolute inset-0 bg-black/40"
				></button>

				<div
					role="dialog"
					aria-modal="true"
					aria-label="Réponses au commentaire"
					class="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-5"
				>
					<button
						type="button"
						onclick={fermer}
						aria-label="Fermer"
						class="absolute top-3 right-4 text-text-muted hover:text-text"
					>
						✕
					</button>

					<p class="text-sm font-bold">{commentOuvert.author}</p>
					<p class="mb-4 text-sm">{commentOuvert.text}</p>

					<form onsubmit={repondre} class="mb-4 flex gap-2">
						<input
							bind:value={reponse}
							placeholder="Déposer une réponse…"
							aria-label="Déposer une réponse"
							class="flex-1 rounded-full border-border bg-background px-4 py-2 text-sm"
						/>
						<button
							type="submit"
							class="rounded-full bg-accent px-4 py-2 text-sm font-bold text-white"
						>
							Répondre
						</button>
					</form>

					{#each reponsesOuvert as reponseItem (reponseItem.id)}
						<div class="mb-2 rounded-xl border border-border bg-background p-3">
							<p class="text-sm font-bold">{reponseItem.author}</p>
							<p class="text-sm">
								<strong>@{commentOuvert.author}</strong>
								{reponseItem.text}
							</p>
						</div>
					{:else}
						<p class="text-sm text-text-muted">Aucune réponse pour l’instant.</p>
					{/each}
				</div>
			</div>
		{/if}
	{:else}
		<p class="mt-4">Ce post n’existe pas.</p>
	{/if}
</main>