<script lang="ts">
	import type { Post } from '#lib/data/fictive-data.ts';

	let { post }: { post: Post } = $props();
</script>

<article class="mb-4 rounded-2xl bg-white p-4">
	<header class="flex items-center justify-between">
		<p class="text-sm text-text/60">
			<strong class="text-text">{post.author}</strong> · {post.role} · {post.date}
		</p>
		<span class="rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-white">
			{post.type === 'blog' ? 'BLOG' : 'NOTE'}
		</span>
	</header>

	<h2 class="mt-2 text-lg font-bold">
		<a href="/post/{post.id}">{post.title}</a>
	</h2>

	{#if post.excerpt}
		<p class="mt-1">{post.excerpt}</p>
	{/if}

	<ul class="mt-3 flex gap-2">
		{#each post.tags as tag}
			<li class="rounded bg-secondary/30 px-2 py-0.5 text-xs font-semibold">#{tag}</li>
		{/each}
	</ul>
</article>