<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page, navigating } from '$app/state';
	import { fly } from 'svelte/transition';

	let { children }: { children: Snippet } = $props();
</script>

<!-- Fine barre de chargement tout en haut lors d'une navigation -->
{#if navigating.to}
	<div class="fixed top-0 right-0 left-0 z-50 h-0.5 overflow-hidden bg-border/40">
		<div class="h-full w-1/2 animate-pulse bg-accent"></div>
	</div>
{/if}

<!-- Transition douce à chaque changement de route -->
{#key page.url.pathname}
	<div in:fly={{ y: 6, duration: 220 }}>
		{@render children()}
	</div>
{/key}