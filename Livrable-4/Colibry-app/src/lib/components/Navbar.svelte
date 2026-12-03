<script lang="ts">
	import { page } from '$app/state';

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
</script>

<header class="sticky top-3 z-20 mx-3 mt-3">
	<div
		class="flex items-center justify-between gap-2 rounded-3xl bg-secondary/30 px-3 py-3 shadow-sm sm:gap-4 sm:px-4"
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

		<nav class="flex items-center gap-1">
			{#each links as link}
				<a
					href={link.href}
					aria-current={page.url.pathname === link.href ? 'page' : undefined}
                    class="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-text/60 transition hover:bg-accent/10 aria-[current=page]:bg-accent/15 aria-[current=page]:text-accent sm:px-4"				>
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
					<span class="max-sm:sr-only">{link.label}</span>
				</a>
			{/each}

			<div class="relative ml-2">
				<button
					onclick={() => (menuOpen = !menuOpen)}
					aria-expanded={menuOpen}
                    class="rounded-full bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-hover sm:px-5"				>
					+ Créer
				</button>

				{#if menuOpen}
					<ul class="absolute right-0 mt-2 w-48 rounded-2xl bg-white p-2 shadow-lg">
						<li>
							<a
								href="/creer/note"
								onclick={() => (menuOpen = false)}
								class="block rounded-xl px-3 py-2 text-sm font-semibold hover:bg-secondary/30">Note</a
							>
						</li>
						<li>
							<a
								href="/creer/blog"
								onclick={() => (menuOpen = false)}
								class="block rounded-xl px-3 py-2 text-sm font-semibold hover:bg-secondary/30">Blog</a
							>
						</li>
					</ul>
				{/if}
			</div>
		</nav>
	</div>
</header>