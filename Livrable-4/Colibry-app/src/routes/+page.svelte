<script lang="ts">
	import { postsStore } from '#lib/posts.svelte';
	import PostCard from '#lib/components/PostCard.svelte';

	// Auteurs suivis (provisoire, en attendant un vrai système d'abonnement)
	const suivis = ['etudiant-1'];

	let onglet = $state<'abonnements' | 'decouverte'>('abonnements');

	const fil = $derived(
		onglet === 'abonnements'
			? postsStore.items.filter((post) => suivis.includes(post.author.id))
			: postsStore.items
	);
</script>

<main class="mx-auto max-w-2xl p-4">
	<div role="tablist" class="mb-4 flex gap-2">
		<button
			role="tab"
			aria-selected={onglet === 'abonnements'}
			onclick={() => (onglet = 'abonnements')}
			class="rounded-full px-4 py-2 text-sm font-semibold aria-selected:bg-secondary/50"
		>
			Abonnements
		</button>
		<button
			role="tab"
			aria-selected={onglet === 'decouverte'}
			onclick={() => (onglet = 'decouverte')}
			class="rounded-full px-4 py-2 text-sm font-semibold aria-selected:bg-secondary/50"
		>
			Découverte
		</button>
	</div>

	{#each fil as post (post.id)}
		<div class="mb-4">
			<PostCard {post} />
		</div>
	{:else}
		<p>Aucun post pour l’instant.</p>
	{/each}
</main>