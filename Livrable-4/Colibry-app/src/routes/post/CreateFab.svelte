<!--UNITILISEE POUR LE MOMENT-->

<script lang="ts">
	import { page } from '$app/state';
	import QuickNoteModal from '../../lib/components/QuickNoteModal.svelte';
	import { postsStore } from '#lib/posts.svelte';

	let menuOpen = $state(false);
	let noteModalOpen = $state(false);
	let toastMessage = $state('');

	let isOnCreatePage = $derived(page.url.pathname.startsWith('/post'));

	function openQuickNote() {
		menuOpen = false;
		noteModalOpen = true;
	}

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			toastMessage = '';
		}, 3000);
	}
</script>

{#if !isOnCreatePage}
	<div class="fixed right-6 bottom-6 z-40 flex flex-col items-end gap-2.5">
		{#if menuOpen}
			<div
				class="w-56 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-lg"
				role="menu"
			>
				<button
					type="button"
					role="menuitem"
					onclick={openQuickNote}
					class="flex w-full flex-col rounded-xl px-3.5 py-2.5 text-left transition hover:bg-background"
				>
					<span class="text-sm font-bold text-accent">Note rapide</span>
					<span class="text-xs text-text-muted">Une pensée, une image ou un lien</span>
				</button>

				<a
					href="/post"
					role="menuitem"
					onclick={() => (menuOpen = false)}
					class="flex w-full flex-col rounded-xl px-3.5 py-2.5 text-left transition hover:bg-background"
				>
					<span class="text-sm font-bold text-primary">Article</span>
					<span class="text-xs text-text-muted">Format long avec mise en forme</span>
				</a>
			</div>
		{/if}

		<button
			type="button"
			onclick={() => (menuOpen = !menuOpen)}
			aria-expanded={menuOpen}
			aria-label="Créer une publication"
			class="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-2xl font-bold text-surface shadow-lg transition hover:scale-105 hover:bg-primary-hover active:scale-95"
		>
			<span class="transition-transform duration-200 {menuOpen ? 'rotate-45' : ''}">+</span>
		</button>
	</div>
{/if}

<QuickNoteModal
	bind:open={noteModalOpen}
	onPublished={() => postsStore.notify('Note publiée sur ton fil !', 'success')}
/>

{#if postsStore.toast}
	<div
		class="fixed bottom-6 left-6 z-50 flex items-center gap-2 rounded-xl border bg-surface px-4 py-2.5 text-sm font-bold shadow-lg {postsStore.toast.variant === 'info'
			? 'border-accent/35 text-accent'
			: 'border-success/35 text-success'}"
	>
		<span>{postsStore.toast.variant === 'info' ? '●' : '✓'}</span>
		<span>{postsStore.toast.message}</span>
	</div>
{/if}