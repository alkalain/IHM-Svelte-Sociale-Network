<script lang="ts">
	import {
		notificationsStore,
		type NotificationType
	} from '#lib/notifications.svelte';
	import { postsStore } from '#lib/posts.svelte';

	type NotifFilter = 'all' | 'unread' | NotificationType;

	let activeFilter = $state<NotifFilter>('all');

	let filteredNotifications = $derived(
		notificationsStore.items.filter((item) => {
			if (activeFilter === 'all') return true;
			if (activeFilter === 'unread') return !item.read;
			return item.type === activeFilter;
		})
	);

	function getBadgeMeta(type: NotificationType) {
		switch (type) {
			case 'like':
				return { icon: '♥', label: "J'aime", style: 'border-primary/30 text-primary' };
			case 'comment':
				return { icon: '💬', label: 'Commentaire', style: 'border-accent/30 text-accent' };
			case 'follow':
				return { icon: '+', label: 'Abonnement', style: 'border-text/20 text-text' };
			default:
				return { icon: '★', label: 'Colibry', style: 'border-border text-text-muted' };
		}
	}

	function handleMarkAllRead() {
		notificationsStore.markAllAsRead();
		postsStore.notify('Toutes les notifications sont marquées comme lues', 'info');
	}

	function handleFollowBack(id: string, name?: string) {
		notificationsStore.toggleFollowBack(id);
		const updated = notificationsStore.items.find((n) => n.id === id);
		if (name && updated) {
			postsStore.notify(
				updated.followingBack ? `Tu suis maintenant ${name}` : `Tu ne suis plus ${name}`,
				'info'
			);
		}
	}
</script>

<svelte:head>
	<title>Notifications — Colibry</title>
</svelte:head>

<div class="min-h-screen bg-background pb-20">
	<!-- Barre supérieure -->
	<div class="mx-auto flex max-w-3xl items-center justify-between px-4 pt-5 pb-3">
		<a
			href="/"
			class="rounded-md border border-border bg-surface px-3 py-1 text-xs font-bold text-text-muted transition hover:border-text hover:text-text"
		>
			← Retour au fil
		</a>

		{#if notificationsStore.items.length === 0}
			<button
				type="button"
				onclick={() => notificationsStore.resetDemo()}
				class="rounded-md border border-border bg-surface px-3 py-1 text-xs font-bold text-text-muted transition hover:border-text hover:text-text"
			>
				Recharger les exemples
			</button>
		{/if}
	</div>

	<!-- Carte principale -->
	<main class="mx-auto max-w-3xl px-4">
		<div class="overflow-hidden rounded-xl border border-border bg-surface">
			<!-- En-tête -->
			<header class="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-5 sm:px-8">
				<div>
					<div class="flex items-center gap-2.5">
						<h1 class="text-xl font-bold text-text">Notifications</h1>
						{#if notificationsStore.unreadCount > 0}
							<span class="rounded-md bg-primary px-2 py-0.5 text-xs font-bold text-surface">
								{notificationsStore.unreadCount} non
								{notificationsStore.unreadCount > 1 ? 'lues' : 'lue'}
							</span>
						{/if}
					</div>
					<p class="mt-0.5 text-xs text-text-muted">
						Activité récente sur ton profil et tes publications
					</p>
				</div>

				{#if notificationsStore.unreadCount > 0}
					<button
						type="button"
						onclick={handleMarkAllRead}
						class="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-bold text-text transition hover:border-accent hover:text-accent"
					>
						Tout marquer comme lu
					</button>
				{/if}
			</header>

			<!-- Filtres -->
			<div class="flex flex-wrap gap-1.5 border-b border-border bg-background/60 px-6 py-3 sm:px-8">
				{#each [
					{ id: 'all', label: 'Toutes' },
					{ id: 'unread', label: `Non lues (${notificationsStore.unreadCount})` },
					{ id: 'like', label: "J'aime" },
					{ id: 'comment', label: 'Commentaires' },
					{ id: 'follow', label: 'Abonnements' }
				] as filter}
					<button
						type="button"
						onclick={() => (activeFilter = filter.id as NotifFilter)}
						class="rounded-md border px-3 py-1 text-xs font-bold transition {activeFilter ===
						filter.id
							? 'border-accent bg-accent text-surface'
							: 'border-border bg-surface text-text-muted hover:text-text'}"
					>
						{filter.label}
					</button>
				{/each}
			</div>

			<!-- Liste des notifications -->
			{#if filteredNotifications.length === 0}
				<div class="px-6 py-14 text-center">
					<p class="text-sm font-bold text-text">Aucune notification ici.</p>
					<p class="mt-1 text-xs text-text-muted">
						{activeFilter === 'unread'
							? 'Tu es parfaitement à jour !'
							: 'Les interactions avec tes articles et ton profil apparaîtront ici.'}
					</p>
				</div>
			{:else}
				<ul class="divide-y divide-border">
					{#each filteredNotifications as notif (notif.id)}
						{@const badge = getBadgeMeta(notif.type)}
						<li
							class="group flex items-start gap-3.5 px-6 py-4 transition sm:px-8 {notif.read
								? 'bg-surface hover:bg-background/40'
								: 'bg-primary/[0.04] hover:bg-primary/[0.07]'}"
						>
							<!-- Avatar / Icône -->
							<div class="relative shrink-0 pt-0.5">
								{#if notif.actor}
									<div
										class="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-xs font-bold text-text"
									>
										{notif.actor.name.slice(0, 2).toUpperCase()}
									</div>
								{:else}
									<div
										class="flex h-10 w-10 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-sm font-bold text-accent"
									>
										★
									</div>
								{/if}

								<span
									class="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border bg-surface text-[10px] font-bold {badge.style}"
									title={badge.label}
								>
									{badge.icon}
								</span>
							</div>

							<!-- Contenu -->
							<div class="min-w-0 flex-1">
								<div class="flex items-start justify-between gap-2">
									<a
										href={notif.link}
										onclick={() => notificationsStore.markAsRead(notif.id)}
										class="block text-sm leading-snug text-text hover:underline"
									>
										{#if notif.actor}
											<strong class="font-bold">{notif.actor.name}</strong>
											<span class="ml-1 text-xs text-text-muted">{notif.actor.handle}</span>
											{' '}
										{/if}
										<span class={notif.read ? 'text-text/80' : 'font-medium text-text'}>
											{notif.message}
										</span>
									</a>

									<!-- Point non lu -->
									{#if !notif.read}
										<span
											class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"
											title="Non lue"
										></span>
									{/if}
								</div>

								{#if notif.preview}
									<p
										class="mt-1.5 rounded-md border border-border/80 bg-background/70 px-3 py-1.5 text-xs leading-relaxed text-text-muted"
									>
										{notif.preview}
									</p>
								{/if}

								<!-- Pied de ligne : date + actions rapides -->
								<div class="mt-2 flex flex-wrap items-center gap-3 text-xs">
									<span class="text-text-muted">{notif.createdAt}</span>

									{#if notif.type === 'follow'}
										<button
											type="button"
											onclick={() => handleFollowBack(notif.id, notif.actor?.name)}
											class="rounded-md border px-2.5 py-0.5 text-[11px] font-bold transition {notif.followingBack
												? 'border-border bg-background text-text-muted hover:border-error hover:text-error'
												: 'border-accent bg-accent text-surface hover:opacity-90'}"
										>
											{notif.followingBack ? 'Suivi ✓' : 'Suivre en retour'}
										</button>
									{/if}

									{#if !notif.read}
										<button
											type="button"
											onclick={() => notificationsStore.markAsRead(notif.id)}
											class="text-[11px] font-bold text-primary hover:underline"
										>
											Marquer comme lu
										</button>
									{/if}

									<button
										type="button"
										onclick={() => notificationsStore.remove(notif.id)}
										class="ml-auto text-[11px] font-bold text-text-muted opacity-0 transition hover:text-error group-hover:opacity-100"
										aria-label="Supprimer cette notification"
									>
										Supprimer
									</button>
								</div>
							</div>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</main>
</div>