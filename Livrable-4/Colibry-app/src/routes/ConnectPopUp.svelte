<script lang="ts">
    import { onMount } from 'svelte';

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

<svelte:window onkeydown={handleKeydown} />

{#if visible}
    <aside class="popup" aria-label="Rejoindre Colibry">
        <div class="popup-copy">
            <p class="eyebrow">Bienvenue sur Colibry</p>
            <h2>Votre prochain projet commence ici.</h2>
            <p>Connectez-vous ou créez un compte pour rejoindre la communauté.</p>
        </div>

        <div class="popup-actions">
            <a class="cta" href="/auth">Se connecter ou créer un compte</a>
        </div>
    </aside>
{/if}

<style>
    .overlay {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: grid;
        place-items: center;
        padding: 1rem;
        background: rgb(19 17 12 / 55%);
    }

    .popup {
    position: fixed;
    z-index: 1000;
    right: 1rem;
    bottom: 1rem;
    left: 1rem;
    width: min(52rem, calc(100% - 2rem));
    margin-inline: auto;
    padding: 1.25rem 1.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    border: 1px solid var(--color-border);
    border-radius: 1rem;
    background: var(--color-surface);
    color: var(--color-text);
    box-shadow: 0 0.75rem 2rem rgb(0 0 0 / 18%);
}

.popup-copy h2 {
    margin: 0;
    font-family: var(--font-sens);
    font-size: 1.4rem;
    line-height: 1.2;
}

.popup-copy p:not(.eyebrow) {
    margin: 0.35rem 0 0;
    color: var(--color-text-muted);
}

.eyebrow {
    margin: 0 0 0.25rem;
    color: var(--color-accent);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
}

.popup-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-shrink: 0;
}

.close {
    padding: 0.5rem;
    border: 0;
    background: transparent;
    color: var(--color-text-muted);
    font: inherit;
    cursor: pointer;
}

@media (max-width: 640px) {
    .popup {
        align-items: stretch;
        flex-direction: column;
        gap: 0.75rem;
    }

    .popup-actions {
        align-items: stretch;
        flex-direction: column;
    }
}

    .cta {
        display: inline-block;
        margin-top: 0.75rem;
        padding: 0.75rem 1rem;
        border-radius: 0.6rem;
        background: var(--color-primary);
        color: white;
        font-weight: 700;
        text-decoration: none;
    }

    .cta:hover {
        background: var(--color-primary-hover);
    }
</style>