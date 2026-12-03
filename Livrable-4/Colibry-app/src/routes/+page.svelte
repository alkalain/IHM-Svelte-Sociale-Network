<script lang="ts">
	import { posts } from '#lib/data/fictive-data.ts';

	const abonnements = posts.filter((post) => post.followed);
</script>

<main class="mx-auto max-w-2xl p-4">
	<h1 class="mb-4 text-xl font-bold">Abonnements</h1>

	{#each abonnements as post (post.id)}
		<article class="mb-4 rounded-2xl bg-white p-4">
			<p class="text-sm text-text/60">
				<strong class="text-text">{post.author}</strong> · {post.role} · {post.date}
			</p>
			<h2 class="mt-2 text-lg font-bold">{post.title}</h2>
			{#if post.excerpt}
				<p class="mt-1">{post.excerpt}</p>
			{/if}
		</article>
	{:else}
		<p>Aucun post pour l’instant.</p>
	{/each}
</main>