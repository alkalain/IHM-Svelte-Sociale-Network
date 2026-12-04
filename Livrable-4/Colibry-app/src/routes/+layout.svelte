<script lang="ts">
	import Navbar from '#lib/components/Navbar.svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import CreateFab from './post/CreateFab.svelte';
	import PageTransition from '#lib/components/PageTransition.svelte';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<Navbar />

<div class="min-h-screen bg-background text-text">
	<PageTransition>
		{@render children()}
	</PageTransition>
	<CreateFab />
</div>

