<script lang="ts">
	import { page } from '$app/state';

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/job-postings', label: 'Job Posting' },
		{ href: '/notifications', label: 'Notifications' }
	];
</script>

<header class="flex items-center justify-between p-4">
	<form role="search">
		<input type="search" placeholder="Rechercher" aria-label="Rechercher" />
	</form>

	<nav class="flex items-center gap-4">
		{#each links as link}
			<a
				href={link.href}
				aria-current={page.url.pathname === link.href ? 'page' : undefined}
				class="aria-[current=page]:font-bold aria-[current=page]:underline"
			>
				{link.label}
			</a>
		{/each}
		<button>Créer</button>
	</nav>
</header>