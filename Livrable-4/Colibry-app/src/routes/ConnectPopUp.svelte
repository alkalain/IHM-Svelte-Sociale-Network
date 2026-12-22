<script lang="ts">
    import { onMount } from 'svelte';
    import { page } from '$app/state';

    let { isAuthenticated = false }: { isAuthenticated?: boolean } = $props();
    let visible = $state(false);

    onMount(() => {
        if (isAuthenticated) return;

        const showOnScroll = () => {
            if (window.scrollY < 30) return;

            visible = true;
            window.removeEventListener('scroll', showOnScroll);
        };

        window.addEventListener('scroll', showOnScroll, { passive: true });
        return () => window.removeEventListener('scroll', showOnScroll);
    });
</script>

{#if visible && page.route.id !== '/auth'}
    <aside class="fixed inset-x-4 bottom-4 z-1000 mx-auto flex w-[min(52rem,calc(100%-2rem))] items-center justify-between gap-6 rounded-2xl border border-border bg-surface px-6 py-5 text-text shadow-[0_0.75rem_2rem_rgb(0_0_0/18%)] max-[641px]:flex-col max-[641px]:items-stretch max-[641px]:gap-3" aria-label="Rejoindre Colibry">
        <div>
            <p class="mb-1 text-[0.75rem] font-bold tracking-[0.1em] text-accent uppercase">Bienvenue sur Colibry</p>
            <h2 class="m-0 font-sans text-[1.4rem] leading-[1.2]">Votre prochain projet commence ici.</h2>
            <p class="mt-[0.35rem] text-text-muted">Connectez-vous ou créez un compte pour rejoindre la communauté.</p>
        </div>

        <div class="flex shrink-0 items-center gap-3 max-[641px]:flex-col max-[641px]:items-stretch">
            <a
                class="mt-3 inline-block rounded-[0.6rem] bg-primary px-4 py-3 font-bold text-white no-underline hover:bg-primary-hover"
                href="/auth">Se connecter ou créer un compte</a>
        </div>
    </aside>
{/if}