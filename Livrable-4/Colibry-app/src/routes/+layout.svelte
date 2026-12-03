<script lang="ts">
    import DemoLinks from './demo/DemoLinks.svelte';
    import './layout.css';
    import favicon from '#lib/assets/favicon.svg';
    import type { LayoutProps } from './$types';
    import { syncAuthenticatedUser } from '#lib/store.svelte.ts';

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

{#if authError}
    <p role="alert">{authError}</p>
{/if}

{@render children()}
<DemoLinks />