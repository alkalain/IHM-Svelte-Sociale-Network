<script lang="ts">
    import DemoLinks from './demo/DemoLinks.svelte';
    import { syncAuthenticatedUser } from '#lib/store.svelte.ts';
	import Navbar from '#lib/components/Navbar.svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import CreateFab from './post/CreateFab.svelte';
	import PageTransition from '#lib/components/PageTransition.svelte';
    import ConnectPopUp from './ConnectPopUp.svelte';

    let { children, data }: LayoutProps = $props();
    let authError = $state('');

    $effect(() => {
        const result = syncAuthenticatedUser(data.authUser);
        authError = result.ok ? '' : result.error;
    });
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

{#if authError}
    <p role="alert">{authError}</p>
{/if}
<ConnectPopUp isAuthenticated={Boolean(data.authUser)} />