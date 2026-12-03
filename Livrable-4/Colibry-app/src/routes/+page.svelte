<script lang="ts">
	import { posts } from '#lib/data/fictive-data.ts';
    import PostCard from '#lib/components/PostCard.svelte';

	const abonnements = posts.filter((post) => post.followed);
</script>

<main class="mx-auto max-w-2xl p-4">
	<h1 class="mb-4 text-xl font-bold">Abonnements</h1>

	{#each abonnements as post (post.id)}
		<PostCard {post} />
        
	{:else}
		<p>Aucun post pour l’instant.</p>
	{/each}
</main>