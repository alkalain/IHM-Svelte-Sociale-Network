<script lang="ts">
    import { untrack } from 'svelte';
    import DemoLinks from './demo/DemoLinks.svelte';
    import { syncAuthenticatedUser } from '#lib/store.svelte.ts';
	import Navbar from '#lib/components/Navbar.svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import PageTransition from '#lib/components/PageTransition.svelte';
    import ConnectPopUp from './ConnectPopUp.svelte';

    let { children, data }: LayoutProps = $props();
    let authError = $state('');

    $effect(() => {
        // Seul un changement de data.authUser doit relancer la synchronisation :
        // sans untrack, l'effet relit les utilisateurs qu'il vient de modifier et boucle
        const authUser = data.authUser;
        const result = untrack(() => syncAuthenticatedUser(authUser));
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
	<!--<CreateFab />-->
</div>

{#if authError}
    <p role="alert">{authError}</p>
{/if}
<ConnectPopUp isAuthenticated={Boolean(data.authUser)} />