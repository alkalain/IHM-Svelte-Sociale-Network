<script lang="ts">
	import { page } from '$app/state';
	import QuickNoteModal from './QuickNoteModal.svelte';
	import { postsStore } from '#lib/posts.svelte';
	import { notificationsStore } from '#lib/notifications.svelte';

	const links = [
		{
			href: '/',
			label: 'Home',
			icon: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'
		},
		{
			href: '/job-postings',
			label: 'Job Posting',
			icon: 'M3 8h18v12H3zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3'
		},
		{
			href: '/notifications',
			label: 'Notifications',
			icon: 'M6 9a6 6 0 1 1 12 0c0 6 2 7 2 7H4s2-1 2-7zM10 20a2 2 0 0 0 4 0'
		},

		{
			href: '/profile',
			label: 'Profil',
			icon: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'
		}
	];

	let menuOpen = $state(false);
	let noteModalOpen = $state(false);

	let accountOpen = $state(false);

	// Utilisateur connecté, fourni par +layout.server.ts
	const user = $derived(page.data.authUser);
	const userName = $derived(user?.name?.trim() || user?.email || '');

	function openQuickNote() {
		menuOpen = false;
		noteModalOpen = true;
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape') {
			menuOpen = false;
			accountOpen = false;
		}
	}}
/>

<header class="sticky top-3 z-20 mx-3 mt-3">
	<div
		class="flex items-center justify-between gap-2 rounded-3xl bg-secondary-lighter px-3 py-3 shadow-sm sm:gap-4 sm:px-4"
	>
		<div class="flex items-center gap-4">
			<a href="/" class="text-lg font-extrabold tracking-tight text-text">Colibry</a>

			<form role="search" class="max-md:hidden">
				<input
					type="search"
					placeholder="Rechercher"
					aria-label="Rechercher"
					class="w-56 rounded-full border-secondary/60 bg-white/70 px-4 py-2 text-sm placeholder:text-text/50 focus:border-accent focus:ring-accent"
				/>
			</form>
		</div>

		<nav class="flex items-center sm:gap-1">
			{#each links as link (link.href)}
				<a
					href={link.href}
					aria-current={page.url.pathname === link.href ? 'page' : undefined}
                    class="relative flex items-center gap-2 rounded-full px-1.5 py-2 text-sm font-semibold text-text/60 transition hover:bg-accent/10 aria-[current=page]:bg-accent/15 aria-[current=page]:text-accent sm:px-4"
				>
				<span class="relative">
					<svg
						viewBox="0 0 24 24"
						class="size-5 text-accent"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d={link.icon} />
					</svg>
					{#if link.href === '/notifications' && notificationsStore.unreadCount > 0}
							<span
								class="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-bold text-surface"
							>
								{notificationsStore.unreadCount > 9 ? '9+' : notificationsStore.unreadCount}
							</span>
						{/if}
					</span>
					<span class="max-sm:sr-only">{link.label}</span>
				</a>
			{/each}

			<div class="relative ml-1 sm:ml-2">
				<button
					type="button"
					onclick={() => {
						menuOpen = !menuOpen;
						accountOpen = false;
					}}
					aria-expanded={menuOpen}
					aria-haspopup="menu"
					class="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-surface shadow-sm transition hover:bg-primary-hover active:scale-95 max-sm:px-3 sm:px-5"
				>
					<span class="inline-block transition-transform duration-200 {menuOpen ? 'rotate-45' : ''}"
						>+</span
					>
					<span class="max-sm:sr-only">Créer</span>
				</button>

				{#if menuOpen}
					<button
						type="button"
						aria-label="Fermer le menu"
						onclick={() => (menuOpen = false)}
						class="fixed inset-0 z-10 cursor-default"
					></button>

					<div
						role="menu"
						class="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-lg"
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
			</div>
			{#if user}
				<div class="relative ml-1">
					<button
						type="button"
						onclick={() => {
							accountOpen = !accountOpen;
							menuOpen = false;
						}}
						aria-expanded={accountOpen}
						aria-controls="account-menu"
						class="flex cursor-pointer items-center gap-2 rounded-full bg-white/70 py-1 px-1 text-sm font-semibold sm:pr-2 text-text transition hover:bg-accent/10"
					>
						<span
							class="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-surface uppercase"
							aria-hidden="true">{userName[0]}</span
						>
						<span class="max-w-32 truncate max-lg:sr-only">{userName}</span>
						<span class="max-sm:hidden" aria-hidden="true">▾</span>
					</button>

					{#if accountOpen}
						<button
							type="button"
							aria-label="Fermer le menu du compte"
							onclick={() => (accountOpen = false)}
							class="fixed inset-0 z-10 cursor-default"
						></button>

						<div
							id="account-menu"
							class="absolute right-0 z-20 mt-2 w-60 rounded-2xl border border-border bg-surface p-1.5 shadow-lg"
						>
							<p class="truncate px-3.5 py-2 text-xs text-text-muted">{user.email}</p>
							<a
								href="/profile"
								onclick={() => (accountOpen = false)}
								class="block rounded-xl px-3.5 py-2.5 text-sm font-bold text-accent transition hover:bg-background"
							>
								Mon profil
							</a>
							<!-- Sans use:enhance : la page est rechargée entièrement après la déconnexion -->
							<form method="POST" action="/auth?/signOut">
								<button
									type="submit"
									class="w-full cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm font-bold text-primary transition hover:bg-background"
								>
									Se déconnecter
								</button>
							</form>
						</div>
					{/if}
				</div>
			{:else}
				<a
					href="/auth"
					class="ml-1 flex items-center rounded-full border border-primary px-2 py-2 text-sm font-bold whitespace-nowrap text-primary transition hover:bg-primary/10 sm:px-4"
				>
					<svg
						viewBox="0 0 24 24"
						class="size-5 sm:hidden"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
					</svg>
					<span class="max-sm:sr-only">Se connecter</span>
				</a>
			{/if}
		</nav>
	</div>
</header>

<QuickNoteModal
	bind:open={noteModalOpen}
	onPublished={() => postsStore.notify('Note publiée sur ton fil !', 'success')}
/>

{#if postsStore.toast}
	<div
		class="fixed bottom-6 left-6 z-50 flex items-center gap-2 rounded-xl border bg-surface px-4 py-2.5 text-sm font-bold shadow-lg {postsStore
			.toast.variant === 'info'
			? 'border-accent/35 text-accent'
			: 'border-success/35 text-success'}"
	>
		<span>{postsStore.toast.variant === 'info' ? '●' : '✓'}</span>
		<span>{postsStore.toast.message}</span>
	</div>
{/if}