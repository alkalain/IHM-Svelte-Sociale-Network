<script lang="ts">
	import { page } from '$app/state';
	import { tick } from 'svelte';
	import { postsStore } from '#lib/posts.svelte.ts';
	import { commentsStore, type Comment } from '#lib/comments.svelte.ts';
	import CommentCard from '#lib/components/CommentCard.svelte';

	const post = $derived(postsStore.items.find((p) => p.id === page.params.id));
	const comments = $derived(commentsStore.topLevel(page.params.id ?? ''));
	const total = $derived(commentsStore.forPost(page.params.id ?? '').length);

	let texte = $state('');

	let vue = $state<string | null>(null);
	let champReponse = $state<HTMLInputElement | null>(null);
	let cible = $state<string | null>(null);

	$effect(() => {
		void vue;
		cible = null;
	});

	async function ouvrirEtRepondre(id: string) {
		vue = id;
		await tick();
		champReponse?.focus();
	}

	const commentVue = $derived(comments.find((c) => c.id === vue));
	const reponsesVue = $derived(vue ? commentsStore.repliesOf(vue) : []);

	let reponseVue = $state('');

	function repondre(event: SubmitEvent) {
		event.preventDefault();
		if (!post || !vue || !reponseVue.trim()) return;
		commentsStore.add(
			post.id,
			postsStore.currentUser.name,
			reponseVue,
			vue,
			cible ?? undefined
		);
		reponseVue = '';
		cible = null;
	}

	function aime(c: Comment) {
		return (c.likes ?? []).includes(postsStore.currentUser.name);
	}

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
			{#if commentVue}
				<button
					type="button"
					onclick={() => (vue = null)}
					class="mb-3 text-sm font-semibold text-accent"
				>
					← Tous les commentaires
				</button>

				<CommentCard
					comment={commentVue}
					replyCount={commentsStore.repliesOf(commentVue.id).length}
					ondeleted={() => (vue = null)}
					onreply={() => {
						cible = null;
						champReponse?.focus();
					}}
				/>

				{#if cible}
					<p class="-mb-2 mt-4 flex items-center gap-2 text-xs text-text-muted">
						Réponse à <strong>@{cible}</strong>
						<button
							type="button"
							onclick={() => (cible = null)}
							aria-label="Annuler la réponse à {cible}"
							class="rounded-full px-2 py-0.5 transition hover:bg-error/10 hover:text-error"
						>
							✕
						</button>
					</p>
				{/if}

				<form onsubmit={repondre} class="mt-4 flex gap-2">
					<input
						bind:this={champReponse}
						bind:value={reponseVue}
						placeholder={cible ? `Répondre à @${cible}…` : 'Déposer une réponse…'}
						aria-label="Déposer une réponse"
						class="flex-1 rounded-full border-border bg-surface px-4 py-2 text-sm"
					/>
					<button type="submit" class="rounded-full bg-accent px-4 py-2 text-sm font-bold text-white">
						Répondre
					</button>
				</form>

				<div class="mt-4">
					{#each reponsesVue as r (r.id)}
						<div class="mb-3">
							<CommentCard
								comment={r}
								mention={r.replyTo ?? commentVue.author}
								onreply={() => {
									cible = r.author;
									champReponse?.focus();
								}}
							/>
						</div>
					{:else}
						<p class="text-sm text-text-muted">Aucune réponse pour l’instant.</p>
					{/each}
				</div>
			{:else}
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
					<div class="mb-3">
						<CommentCard
							{comment}
							replyCount={commentsStore.repliesOf(comment.id).length}
							onopen={() => (vue = comment.id)}
							onreply={() => ouvrirEtRepondre(comment.id)}
						/>
					</div>
				{:else}
					<p class="text-sm text-text-muted">Aucun commentaire pour l’instant.</p>
				{/each}
			{/if}
		</section>
	{:else}
		<p class="mt-4">Ce post n’existe pas.</p>
	{/if}
</main>