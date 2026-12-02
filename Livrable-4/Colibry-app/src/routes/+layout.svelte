<script lang="ts">
	import DemoLinks from './demo/DemoLinks.svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import CreateFab from '#lib/components/CreateFab.svelte';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="min-h-screen bg-background text-text">
	{@render children()}
	<CreateFab />
</div>

<!-- {@render children()} -->
<!-- <DemoLinks />-->
