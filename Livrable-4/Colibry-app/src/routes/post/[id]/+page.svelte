<script lang="ts">
	import { page } from '$app/state';
	import { postsStore } from '#lib/posts.svelte.ts';
    import { commentsStore, type Comment } from '#lib/comments.svelte.ts';


	const post = $derived(postsStore.items.find((p) => p.id === page.params.id));
	const comments = $derived(commentsStore.topLevel(page.params.id ?? ''));
	const total = $derived(commentsStore.forPost(page.params.id ?? '').length);

	let texte = $state('');

    let vue = $state<string | null>(null);
    const commentVue = $derived(comments.find((c) => c.id === vue));
    const reponsesVue = $derived(vue ? commentsStore.repliesOf(vue) : []);

    let reponseVue = $state('');

    function repondre(event: SubmitEvent) {
        event.preventDefault();
        if (!post || !vue || !reponseVue.trim()) return;
        commentsStore.add(post.id, postsStore.currentUser.name, reponseVue, vue);
        reponseVue = '';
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

                <div class="rounded-xl border border-border bg-surface p-4">
                    <p class="text-sm font-bold">{commentVue.author}</p>
                    <p class="mt-1 text-sm">{commentVue.text}</p>
                    <div class="mt-3 flex items-center gap-4 text-xs text-text-muted">
                        <button
                            type="button"
                            onclick={() => commentsStore.toggleLike(commentVue.id, postsStore.currentUser.name)}
                            aria-label={aime(commentVue) ? 'Retirer le like' : 'Aimer ce commentaire'}
                            aria-pressed={aime(commentVue)}
                            class="inline-flex items-center gap-1.5 hover:text-primary {aime(commentVue)
                                ? 'text-primary'
                                : ''}"
                        >
                    <svg
                        viewBox="0 0 24 24"
                        fill={aime(commentVue) ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        class="size-4"
                        aria-hidden="true"
                    >
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                    {(commentVue.likes ?? []).length}
                    </button>

                    <span class="inline-flex items-center gap-1.5">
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
                        {reponsesVue.length}
                    </span>
	             </div>
               </div>

              <form onsubmit={repondre} class="mt-4 flex gap-2">
                <input
                    bind:value={reponseVue}
                    placeholder="Déposer une réponse…"
                    aria-label="Déposer une réponse"
                    class="flex-1 rounded-full border-border bg-surface px-4 py-2 text-sm"
                />
                <button type="submit" class="rounded-full bg-accent px-4 py-2 text-sm font-bold text-white">
                    Répondre
                </button>
              </form>



               <div class="mt-4">
                    {#each reponsesVue as r (r.id)}
                        <div class="mb-3 rounded-xl border border-border bg-surface p-3">
                            <p class="text-sm font-bold">{r.author}</p>
                            <p class="text-sm">
                                <strong>@{commentVue.author}</strong>
                                {r.text}
                            </p>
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
                <div class="relative mb-3 rounded-xl border border-border bg-surface p-3 transition hover:border-secondary">
                    <button
                        type="button"
                        onclick={() => (vue = comment.id)}
                        aria-label="Voir le commentaire de {comment.author}"
                        class="absolute inset-0 rounded-xl"
                    ></button>				
                	<p class="text-sm font-bold">{comment.author}</p>
					<p class="text-sm">{comment.text}</p>
				<div class="mt-3 flex items-center gap-4 text-xs text-text-muted">
                    <button
                        type="button"
                        onclick={() => commentsStore.toggleLike(comment.id, postsStore.currentUser.name)}
                        aria-label={aime(comment) ? 'Retirer le like' : 'Aimer ce commentaire'}
                        aria-pressed={aime(comment)}
                        class="relative z-10 inline-flex items-center gap-1.5 hover:text-primary {aime(comment)
                            ? 'text-primary'
                            : ''}"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill={aime(comment) ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            class="size-4"
                            aria-hidden="true"
                        >
                            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                        </svg>
                        {(comment.likes ?? []).length}
                    </button>

                    <span class="inline-flex items-center gap-1.5">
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