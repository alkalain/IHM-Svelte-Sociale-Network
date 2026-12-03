<script lang="ts">
	import { page } from '$app/state';
	import { postsStore } from '#lib/posts.svelte.ts';

	const post = $derived(postsStore.items.find((p) => p.id === page.params.id));

	function formatDate(iso: string) {
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return iso;
		return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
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
	{:else}
		<p class="mt-4">Ce post n’existe pas.</p>
	{/if}
</main>