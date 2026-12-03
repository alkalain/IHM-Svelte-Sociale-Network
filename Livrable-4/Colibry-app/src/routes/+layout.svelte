<script lang="ts">
	import Navbar from '#lib/components/Navbar.svelte';
	import DemoLinks from './demo/DemoLinks.svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<Navbar />

{@render children()}
<DemoLinks />
