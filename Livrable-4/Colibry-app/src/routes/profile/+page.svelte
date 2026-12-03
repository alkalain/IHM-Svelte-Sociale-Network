<script lang="ts">
	import { postsStore } from '#lib/posts.svelte';
	import PostCard from '../post/PostCard.svelte';

	type ProfileTab = 'about' | 'blog' | 'cv';
	type BlogFilter = 'all' | 'article' | 'note';

	let activeTab = $state<ProfileTab>('about');
	let blogFilter = $state<BlogFilter>('all');

	// Permet de prévisualiser le profil comme propriétaire ou comme visiteur
	let isOwnProfile = $state(true);
	let isFollowing = $state(false);
	let followersCount = $state(128);
	const followingCount = 64;

	// Données temporaires pour About me et CV (en attendant la BDD)
	const profileDetails = {
		bio: "Étudiante en informatique & design d'interfaces. Je documente mes projets web, mes trouvailles UX et mes notes de cours.",
		location: 'Grenoble, France',
		school: 'Université Grenoble Alpes',
		links: [
			{ label: 'GitHub', url: 'https://github.com' },
			{ label: 'Portfolio', url: 'https://colibry.app' },
			{ label: 'LinkedIn', url: 'https://linkedin.com' }
		],
		about: {
			headline: 'Concevoir des outils simples et utiles pour les étudiants',
			paragraphs: [
				"Je m'intéresse particulièrement à l'ergonomie web, au design éditorial et au développement front-end avec SvelteKit.",
				"Sur Colibry, je partage l'avancement de mes projets universitaires, des retours d'expérience sur mes stages et des ressources qui m'ont débloquée."
			],
			featuredProject: {
				title: 'Projet en cours — Colibry',
				description:
					"Conception d'un réseau social étudiant orienté portfolio, notes courtes et articles de fond.",
				tags: ['SvelteKit', 'IHM', 'Tailwind']
			}
		},
		cv: {
			education: [
				{
					period: '2024 — 2026',
					title: 'Master / Licence Informatique — Parcours IHM',
					place: 'Université Grenoble Alpes',
					details: 'Conception centrée utilisateur, développement web, bases de données.'
				},
				{
					period: '2022 — 2024',
					title: 'BUT Informatique',
					place: 'IUT2 Grenoble',
					details: 'Algorithmique, génie logiciel et projets en équipe.'
				}
			],
			experiences: [
				{
					period: 'Été 2025',
					title: 'Stagiaire Développeuse Front-End',
					place: 'Studio Numérique Alpin',
					details:
						"Refonte de l'espace utilisateur, mise en place de composants réutilisables et tests d'utilisabilité."
				},
				{
					period: '2024 — 2025',
					title: 'Responsable Communication — BDE Info',
					place: 'Association étudiante',
					details: "Création de supports visuels et organisation d'ateliers découverte web."
				}
			],
			skills: ['SvelteKit', 'TypeScript', 'Tailwind CSS', 'Figma', 'SQL / Drizzle', 'Git']
		}
	};

	let filteredPosts = $derived(
		postsStore.items.filter((post) => blogFilter === 'all' || post.type === blogFilter)
	);

	function toggleFollow() {
		isFollowing = !isFollowing;
		followersCount += isFollowing ? 1 : -1;
		postsStore.notify(
			isFollowing
				? `Tu suis maintenant ${postsStore.currentUser.name}`
				: `Tu ne suis plus ${postsStore.currentUser.name}`,
			'info'
		);
	}

	function handleEditClick() {
		postsStore.notify('La personnalisation du profil arrive bientôt !', 'info');
	}
</script>

<svelte:head>
	<title>{postsStore.currentUser.name} — Colibry</title>
</svelte:head>

<div class="min-h-screen bg-background pb-24">
	<!-- Barre supérieure légère -->
	<div class="mx-auto flex max-w-3xl items-center justify-between px-4 pt-5 pb-3">
		<a
			href="/"
			class="rounded-md border border-border bg-surface px-3 py-1 text-xs font-bold text-text-muted transition hover:border-accent hover:text-accent"
		>
			← Retour au fil
		</a>

		<!-- Switch de test (pratique pour la démo IHM) -->
		<button
			type="button"
			onclick={() => (isOwnProfile = !isOwnProfile)}
			class="rounded-md border border-border bg-surface px-3 py-1 text-xs font-bold text-text-muted transition hover:border-text hover:text-text"
		>
			Vue : {isOwnProfile ? 'Mon profil' : 'Visiteur'}
		</button>
	</div>

	<!-- Carte principale centrée (façon Tumblr / maquette) -->
	<main class="mx-auto max-w-3xl px-4">
		<div class="overflow-hidden rounded-xl border border-border bg-surface">
			<!-- Bannière -->
			<div
				class="relative h-40 w-full border-b border-border bg-gradient-to-r from-primary/85 via-secondary to-accent/70 sm:h-48"
			>
				<div
					class="absolute inset-0 opacity-15"
					style="background-image: radial-gradient(currentColor 1px, transparent 1px); background-size: 18px 18px;"
				></div>
			</div>

			<!-- En-tête profil centré -->
			<div class="relative px-6 pb-6 text-center sm:px-10">
				<!-- Avatar centré qui chevauche la bannière -->
				<div class="-mt-12 mb-3 flex justify-center">
					<div
						class="flex h-24 w-24 items-center justify-center rounded-full border-4 border-surface bg-primary text-2xl font-bold text-surface"
					>
						{postsStore.currentUser.name.slice(0, 2).toUpperCase()}
					</div>
				</div>

				<!-- Identité -->
				<h1 class="text-2xl font-bold text-text">{postsStore.currentUser.name}</h1>
				<p class="mt-0.5 text-sm font-bold text-accent">{postsStore.currentUser.handle}</p>
				<p class="mt-1 text-xs text-text-muted">
					{postsStore.currentUser.role} • {profileDetails.location}
				</p>

				<!-- Bio centrée -->
				<p class="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-text/90">
					{profileDetails.bio}
				</p>

				<!-- Compteurs -->
				<div class="mt-4 flex items-center justify-center gap-6 text-xs text-text-muted">
					<span>
						<strong class="text-text">{postsStore.items.length}</strong>
						{postsStore.items.length > 1 ? 'publications' : 'publication'}
					</span>
					<span>
						<strong class="text-text">{followersCount}</strong> abonnés
					</span>
					<span>
						<strong class="text-text">{followingCount}</strong> abonnements
					</span>
				</div>

				<!-- Bouton d'action principal -->
				<div class="mt-5 flex justify-center gap-2.5">
					{#if isOwnProfile}
						<button
							type="button"
							onclick={handleEditClick}
							class="rounded-lg border border-border bg-background px-4 py-2 text-xs font-bold text-text transition hover:border-accent hover:text-accent"
						>
							Modifier le profil
						</button>
					{:else}
						<button
							type="button"
							onclick={toggleFollow}
							class="rounded-lg px-5 py-2 text-xs font-bold transition {isFollowing
								? 'border border-border bg-background text-text hover:border-error hover:text-error'
								: 'bg-primary text-surface hover:bg-primary-hover'}"
						>
							{isFollowing ? 'Suivi ✓' : 'Suivre'}
						</button>
					{/if}
				</div>
			</div>

			<!-- Onglets About me / Blog / CV (style segmenté bleu) -->
			<div class="border-y border-border bg-background/60 px-6 py-3 sm:px-10">
				<div
					class="grid grid-cols-3 overflow-hidden rounded-lg border border-border bg-surface text-sm font-bold"
					role="tablist"
				>
					<button
						type="button"
						role="tab"
						aria-selected={activeTab === 'about'}
						onclick={() => (activeTab = 'about')}
						class="py-2 text-center transition {activeTab === 'about'
							? 'bg-accent text-surface'
							: 'text-text-muted hover:bg-background hover:text-text'}"
					>
						About me
					</button>
					<button
						type="button"
						role="tab"
						aria-selected={activeTab === 'blog'}
						onclick={() => (activeTab = 'blog')}
						class="border-x border-border py-2 text-center transition {activeTab === 'blog'
							? 'bg-accent text-surface'
							: 'text-text-muted hover:bg-background hover:text-text'}"
					>
						Blog ({postsStore.items.length})
					</button>
					<button
						type="button"
						role="tab"
						aria-selected={activeTab === 'cv'}
						onclick={() => (activeTab = 'cv')}
						class="py-2 text-center transition {activeTab === 'cv'
							? 'bg-accent text-surface'
							: 'text-text-muted hover:bg-background hover:text-text'}"
					>
						CV
					</button>
				</div>
			</div>

			<!-- Contenu de l'onglet actif -->
			<div class="p-6 sm:p-10">
				{#if activeTab === 'about'}
					<!-- ONGLET ABOUT ME -->
					<section class="space-y-6">
						<div class="space-y-3">
							<h2 class="text-xl font-bold text-text">{profileDetails.about.headline}</h2>
							{#each profileDetails.about.paragraphs as paragraph}
								<p class="text-sm leading-relaxed text-text/90">{paragraph}</p>
							{/each}
						</div>

						<!-- Projet mis en avant -->
						<div class="rounded-lg border border-border bg-background/60 p-5">
							<span class="text-[11px] font-bold uppercase tracking-wider text-accent">
								Projet à la une
							</span>
							<h3 class="mt-1 text-base font-bold text-text">
								{profileDetails.about.featuredProject.title}
							</h3>
							<p class="mt-1.5 text-sm text-text-muted">
								{profileDetails.about.featuredProject.description}
							</p>
							<div class="mt-3 flex flex-wrap gap-1.5">
								{#each profileDetails.about.featuredProject.tags as tag}
									<span
										class="rounded-md border border-accent/30 bg-surface px-2 py-0.5 text-xs font-bold text-accent"
									>
										#{tag}
									</span>
								{/each}
							</div>
						</div>

						<!-- Liens externes -->
						<div class="flex flex-wrap items-center gap-2 border-t border-border pt-5">
							<span class="mr-1 text-xs font-bold text-text-muted">Liens :</span>
							{#each profileDetails.links as link}
								<a
									href={link.url}
									target="_blank"
									rel="noopener noreferrer"
									class="rounded-md border border-border bg-background px-3 py-1 text-xs font-bold text-accent transition hover:border-accent"
								>
									↗ {link.label}
								</a>
							{/each}
						</div>
					</section>
				{:else if activeTab === 'blog'}
					<!-- ONGLET BLOG -->
					<section class="space-y-4">
						<!-- Filtres rapides -->
						<div class="flex items-center justify-between gap-2">
							<div class="flex gap-1.5">
								{#each [
									{ id: 'all', label: 'Tout' },
									{ id: 'article', label: 'Articles' },
									{ id: 'note', label: 'Notes' }
								] as filter}
									<button
										type="button"
										onclick={() => (blogFilter = filter.id as BlogFilter)}
										class="rounded-md border px-3 py-1 text-xs font-bold transition {blogFilter ===
										filter.id
											? 'border-accent bg-accent text-surface'
											: 'border-border bg-background text-text-muted hover:text-text'}"
									>
										{filter.label}
									</button>
								{/each}
							</div>
						</div>

						{#if filteredPosts.length === 0}
							<div
								class="rounded-lg border border-dashed border-border bg-background/50 px-6 py-10 text-center"
							>
								<p class="text-sm font-bold text-text">Aucune publication dans cette catégorie.</p>
								<p class="mt-1 text-xs text-text-muted">
									Utilise le bouton + en bas à droite pour publier une note ou un article.
								</p>
							</div>
						{:else}
							<div class="space-y-4">
								{#each filteredPosts as post (post.id)}
									<PostCard {post} />
								{/each}
							</div>
						{/if}
					</section>
				{:else}
					<!-- ONGLET CV -->
					<section class="space-y-8">
						<!-- Formation -->
						<div>
							<h2
								class="mb-4 border-b border-border pb-2 text-xs font-bold uppercase tracking-wider text-accent"
							>
								Formation
							</h2>
							<div class="space-y-4">
								{#each profileDetails.cv.education as item}
									<div class="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
										<div>
											<h3 class="text-sm font-bold text-text">{item.title}</h3>
											<p class="text-xs font-bold text-text-muted">{item.place}</p>
											<p class="mt-1 text-xs leading-relaxed text-text/85">{item.details}</p>
										</div>
										<span class="shrink-0 text-xs font-bold text-text-muted">{item.period}</span>
									</div>
								{/each}
							</div>
						</div>

						<!-- Expériences -->
						<div>
							<h2
								class="mb-4 border-b border-border pb-2 text-xs font-bold uppercase tracking-wider text-accent"
							>
								Expériences & Projets
							</h2>
							<div class="space-y-4">
								{#each profileDetails.cv.experiences as item}
									<div class="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
										<div>
											<h3 class="text-sm font-bold text-text">{item.title}</h3>
											<p class="text-xs font-bold text-text-muted">{item.place}</p>
											<p class="mt-1 text-xs leading-relaxed text-text/85">{item.details}</p>
										</div>
										<span class="shrink-0 text-xs font-bold text-text-muted">{item.period}</span>
									</div>
								{/each}
							</div>
						</div>

						<!-- Compétences -->
						<div>
							<h2
								class="mb-3 border-b border-border pb-2 text-xs font-bold uppercase tracking-wider text-accent"
							>
								Compétences
							</h2>
							<div class="flex flex-wrap gap-2">
								{#each profileDetails.cv.skills as skill}
									<span
										class="rounded-md border border-border bg-background px-3 py-1 text-xs font-bold text-text"
									>
										{skill}
									</span>
								{/each}
							</div>
						</div>
					</section>
				{/if}
			</div>
		</div>
	</main>
</div>