<script lang="ts">
	import { page } from '$app/state';
	import { postsStore } from '#lib/posts.svelte.ts';
    import { commentsStore } from '#lib/comments.svelte.ts';

	const post = $derived(postsStore.items.find((p) => p.id === page.params.id));

	function formatDate(iso: string) {
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return iso;
		return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
	}

    const comments = $derived(commentsStore.topLevel(page.params.id ?? ''));

let texte = $state('');
let repondreA = $state<string | null>(null);
let reponse = $state('');

function repondre(event: SubmitEvent, parentId: string) {
	event.preventDefault();
	if (!post || !reponse.trim()) return;
	commentsStore.add(post.id, postsStore.currentUser.name, reponse, parentId);
	reponse = '';
	repondreA = null;
}

const total = $derived(commentsStore.forPost(page.params.id ?? '').length);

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
            <h2 class="mb-3 font-bold">Commentaires ({comments.length})</h2>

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
                {@const replies = commentsStore.repliesOf(comment.id)}
                <div class="mb-4">
                    <div class="rounded-xl border border-border bg-surface p-3">
                        <p class="text-sm font-bold">{comment.author}</p>
                        <p class="text-sm">{comment.text}</p>
                        <button
                            type="button"
                            onclick={() => (repondreA = repondreA === comment.id ? null : comment.id)}
                            class="mt-1 text-xs text-text-muted hover:text-text"
                        >
                            répondre
                        </button>
                    </div>

                    {#if repondreA === comment.id}
                        <form onsubmit={(event) => repondre(event, comment.id)} class="mt-2 ml-8 flex gap-2">
                            <input
                                bind:value={reponse}
                                placeholder="Répondre à {comment.author}…"
                                aria-label="Répondre à {comment.author}"
                                class="flex-1 rounded-full border-border bg-surface px-4 py-2 text-sm"
                            />
                            <button type="submit" class="rounded-full bg-accent px-4 py-2 text-sm font-bold text-white">
                                Répondre
                            </button>
                        </form>
                    {/if}

                    {#if replies.length > 0}
                        <p class="mt-2 ml-8 text-xs text-text-muted">
                            {replies.length} commentaire{replies.length > 1 ? 's' : ''}
                        </p>
                        <div class="mt-1 ml-8 border-l-2 border-border pl-3">
                            {#each replies as reply (reply.id)}
                                <div class="mb-2 rounded-xl border border-border bg-surface p-3">
                                    <p class="text-sm font-bold">{reply.author}</p>
                                    <p class="text-sm">
                                        <strong>@{comment.author}</strong>
                                        {reply.text}
                                    </p>
                                </div>
                            {/each}
                        </div>
                    {/if}
                </div>
            {:else}
                <p class="text-sm text-text-muted">Aucun commentaire pour l’instant.</p>
            {/each}
        </section>
	{:else}
		<p class="mt-4">Ce post n’existe pas.</p>
	{/if}
</main>