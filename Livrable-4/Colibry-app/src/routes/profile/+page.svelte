<script lang="ts">
	import { postsStore } from '#lib/posts.svelte';
	import {
		profileStore,
		BANNER_PRESETS,
		ACCENT_PRESETS,
		BACKGROUND_PRESETS,
		FONT_PRESETS,
		STATUS_PRESETS,
		type ProfileData
	} from '#lib/profile.svelte';

	import PostCard from '#lib/components/PostCard.svelte';
	import { beforeNavigate, goto } from '$app/navigation';

	type ProfileTab = 'about' | 'blog' | 'cv';
	type BlogFilter = 'all' | 'article' | 'note';

	let activeTab = $state<ProfileTab>('about');
	let blogFilter = $state<BlogFilter>('all');

	let isOwnProfile = $state(true);
	let isFollowing = $state(false);
	let followersCount = $state(128);
	const followingCount = 64;

	let isEditing = $state(false);
	let aboutPreview = $state(false);
	let draft = $state<ProfileData>(structuredClone($state.snapshot(profileStore.data)));
	let aboutTextarea = $state<HTMLTextAreaElement | null>(null);

	let bannerError = $state(false);
	let avatarError = $state(false);
	let aboutImageError = $state(false);

	let newSkill = $state('');
	let newProjectTag = $state('');
	let newEdu = $state({ period: '', title: '', place: '', details: '' });
	let newExp = $state({ period: '', title: '', place: '', details: '' });

	let display = $derived(isEditing ? draft : profileStore.data);

	let activeBannerClasses = $derived(
		BANNER_PRESETS.find((b) => b.id === display.bannerPreset)?.classes ??
			BANNER_PRESETS[0].classes
	);

	let ownPosts = $derived(
		postsStore.items.filter((post) => post.author.id === postsStore.currentUser.id)
	);

	let filteredPosts = $derived(
		ownPosts.filter((post) => blogFilter === 'all' || post.type === blogFilter)
	);

	let headingFontClass = $derived(
		display.fontStyle === 'editorial'
			? 'font-serif tracking-tight'
			: display.fontStyle === 'tech'
				? 'font-mono tracking-tight'
				: 'font-sans'
	);

	let pageBgStyle = $derived.by(() => {
		if (display.pageBackground === 'dots') {
			return 'background-image: radial-gradient(color-mix(in srgb, var(--color-text) 14%, transparent) 1px, transparent 1px); background-size: 20px 20px;';
		}
		if (display.pageBackground === 'grid') {
			return 'background-image: linear-gradient(to right, color-mix(in srgb, var(--color-text) 7%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-text) 7%, transparent) 1px, transparent 1px); background-size: 24px 24px;';
		}
		if (display.pageBackground === 'tinted') {
			return `background-color: color-mix(in srgb, ${display.accentColor} 8%, var(--color-background));`;
		}
		return '';
	});

	let showLeaveWarning = $state(false);
	let pendingPath = $state<string | null>(null);

	let hasUnsavedChanges = $derived(
		isEditing &&
			JSON.stringify($state.snapshot(draft)) !==
				JSON.stringify($state.snapshot(profileStore.data))
	);

	beforeNavigate(({ to, cancel }) => {
		if (hasUnsavedChanges && !showLeaveWarning) {
			cancel();
			pendingPath = to?.url.pathname ?? null;
			showLeaveWarning = true;
		}
	});

	function startEditing() {
		draft = structuredClone($state.snapshot(profileStore.data));
		bannerError = false;
		avatarError = false;
		aboutImageError = false;
		aboutPreview = false;
		isEditing = true;
	}

	function cancelEditing() {
		if (hasUnsavedChanges) {
			pendingPath = null;
			showLeaveWarning = true;
			return;
		}
		isEditing = false;
		aboutPreview = false;
		postsStore.notify('Modifications annulées', 'info');
	}

	function confirmLeave() {
		showLeaveWarning = false;
		isEditing = false;
		aboutPreview = false;
		postsStore.notify('Modifications annulées', 'info');

		if (pendingPath) {
			const target = pendingPath;
			pendingPath = null;
			goto(target);
		}
	}

	function saveEditing() {
		profileStore.update(structuredClone($state.snapshot(draft)));
		isEditing = false;
		aboutPreview = false;
		postsStore.notify('Profil enregistré !', 'success');
	}

	function toggleViewMode() {
		isOwnProfile = !isOwnProfile;
		if (!isOwnProfile && isEditing) isEditing = false;
	}

	function toggleFollow() {
		isFollowing = !isFollowing;
		followersCount += isFollowing ? 1 : -1;
		postsStore.notify(
			isFollowing
				? `Tu suis maintenant ${display.name}`
				: `Tu ne suis plus ${display.name}`,
			'info'
		);
	}

	function insertAboutFormat(prefix: string, suffix = '') {
		if (!aboutTextarea) return;
		const start = aboutTextarea.selectionStart;
		const end = aboutTextarea.selectionEnd;
		const text = draft.about.content;
		const selected = text.slice(start, end) || 'texte';
		draft.about.content = text.slice(0, start) + prefix + selected + suffix + text.slice(end);
	}

	function appendSnippet(snippet: string) {
		const sep = draft.about.content.trim() ? '\n\n' : '';
		draft.about.content = draft.about.content + sep + snippet;
	}

	function enableFeaturedProject() {
		draft.about.featuredProject = {
			title: '',
			description: '',
			tags: []
		};
	}

	function removeFeaturedProject() {
		draft.about.featuredProject = null;
	}

	function addProjectTag() {
		if (!draft.about.featuredProject) return;
		const cleaned = newProjectTag.trim().replace(/^#/, '');
		if (!cleaned || draft.about.featuredProject.tags.includes(cleaned)) return;
		draft.about.featuredProject.tags = [...draft.about.featuredProject.tags, cleaned];
		newProjectTag = '';
	}

	function removeProjectTag(tag: string) {
		if (!draft.about.featuredProject) return;
		draft.about.featuredProject.tags = draft.about.featuredProject.tags.filter((t) => t !== tag);
	}

	function addSkill() {
		const cleaned = newSkill.trim();
		if (!cleaned || draft.cv.skills.includes(cleaned)) return;
		draft.cv.skills = [...draft.cv.skills, cleaned];
		newSkill = '';
	}

	function removeSkill(skill: string) {
		draft.cv.skills = draft.cv.skills.filter((s) => s !== skill);
	}

	function addCvEntry(section: 'education' | 'experiences') {
		const source = section === 'education' ? newEdu : newExp;
		if (!source.title.trim()) return;
		draft.cv[section] = [
			{
				id: crypto.randomUUID(),
				period: source.period.trim() || 'En cours',
				title: source.title.trim(),
				place: source.place.trim(),
				details: source.details.trim()
			},
			...draft.cv[section]
		];
		if (section === 'education') {
			newEdu = { period: '', title: '', place: '', details: '' };
		} else {
			newExp = { period: '', title: '', place: '', details: '' };
		}
	}

	function removeCvEntry(section: 'education' | 'experiences', id: string) {
		draft.cv[section] = draft.cv[section].filter((item) => item.id !== id);
	}
</script>

<svelte:head>
	<title>{display.name || 'Profil'} — Colibry</title>
</svelte:head>

<div class="min-h-screen bg-background pb-24 transition-colors" style={pageBgStyle}>
	<!-- Barre sticky unifiée en mode édition -->
	{#if isEditing}
		<div class="sticky top-[5.25rem] z-10 border-b border-border bg-surface/95 backdrop-blur-xs">
			<div class="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
				<div class="flex items-center gap-2">
					<span
						class="h-2 w-2 rounded-full"
						style="background-color: {display.accentColor}"
					></span>
					<span class="text-xs font-bold text-text">
						Mode édition — aperçu en direct
					</span>
				</div>

				<div class="flex items-center gap-2">
					<button
						type="button"
						onclick={cancelEditing}
						class="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-bold text-text-muted transition hover:border-text hover:text-text"
					>
						Annuler
					</button>
					<button
						type="button"
						onclick={saveEditing}
						style="background-color: {display.accentColor}"
						class="rounded-md px-4 py-1.5 text-xs font-bold text-surface transition hover:opacity-90"
					>
						Enregistrer
					</button>
				</div>
			</div>
		</div>
	{/if}

	<!-- Barre supérieure -->
	<div class="mx-auto flex max-w-3xl items-center justify-between px-4 pt-5 pb-3">
		<a
			href="/"
			class="rounded-md border border-border bg-surface px-3 py-1 text-xs font-bold text-text-muted transition hover:border-text hover:text-text"
		>
			← Retour au fil
		</a>

		<button
			type="button"
			onclick={toggleViewMode}
			class="rounded-md border border-border bg-surface px-3 py-1 text-xs font-bold text-text-muted transition hover:border-text hover:text-text"
		>
			Vue : {isOwnProfile ? 'Mon profil' : 'Visiteur'}
		</button>
	</div>

	<!-- Carte principale centrée -->
	<main class="mx-auto max-w-3xl px-4">
		<div class="overflow-hidden rounded-xl border border-border bg-surface">
			<!-- Bannière -->
			<div
				class="relative h-40 w-full border-b border-border bg-gradient-to-r sm:h-48 {activeBannerClasses}"
			>
				{#if display.bannerUrl.trim() && !bannerError}
					<img
						src={display.bannerUrl}
						alt="Bannière du profil"
						onerror={() => (bannerError = true)}
						class="h-full w-full object-cover"
					/>
				{:else}
					<div
						class="absolute inset-0 opacity-15"
						style="background-image: radial-gradient(currentColor 1px, transparent 1px); background-size: 18px 18px;"
					></div>
				{/if}
			</div>

			<!-- En-tête profil centré -->
			<div class="relative px-6 pb-6 text-center sm:px-10">
				<div class="-mt-12 mb-3 flex justify-center">
					{#if display.avatarUrl.trim() && !avatarError}
						<img
							src={display.avatarUrl}
							alt={display.name}
							onerror={() => (avatarError = true)}
							class="h-24 w-24 rounded-full border-4 border-surface bg-surface object-cover"
						/>
					{:else}
						<div
							style="background-color: {display.accentColor}"
							class="flex h-24 w-24 items-center justify-center rounded-full border-4 border-surface text-2xl font-bold text-surface {headingFontClass}"
						>
							{(display.name || '??').slice(0, 2).toUpperCase()}
						</div>
					{/if}
				</div>

				<h1 class="text-2xl font-bold text-text {headingFontClass}">
					{display.name || 'Ton prénom et nom'}
				</h1>
				<p class="mt-0.5 text-sm font-bold" style="color: {display.accentColor}">
					{display.handle}
				</p>
				<p class="mt-1 text-xs text-text-muted">
					{display.role} • {display.location}
				</p>

				{#if display.statusBadge}
					<div class="mt-2.5 flex justify-center">
						<span
							class="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-0.5 text-xs font-bold text-text"
						>
							<span
								class="h-1.5 w-1.5 rounded-full"
								style="background-color: {display.accentColor}"
							></span>
							{display.statusBadge}
						</span>
					</div>
				{/if}

				<p class="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-text/90">
					{display.bio}
				</p>

				{#if !isEditing}
					<div class="mt-4 flex items-center justify-center gap-6 text-xs text-text-muted">
						<span>
							<strong class="text-text">{ownPosts.length}</strong>
							{ownPosts.length > 1 ? 'publications' : 'publication'}
						</span>
						<span>
							<strong class="text-text">{followersCount}</strong> abonnés
						</span>
						<span>
							<strong class="text-text">{followingCount}</strong> abonnements
						</span>
					</div>

					<div class="mt-5 flex justify-center gap-2.5">
						{#if isOwnProfile}
							<button
								type="button"
								onclick={startEditing}
								class="rounded-lg border border-border bg-background px-4 py-2 text-xs font-bold text-text transition hover:border-text"
							>
								Modifier le profil
							</button>
						{:else}
							<button
								type="button"
								onclick={toggleFollow}
								style={!isFollowing ? `background-color: ${display.accentColor}` : ''}
								class="rounded-lg px-5 py-2 text-xs font-bold transition {isFollowing
									? 'border border-border bg-background text-text hover:border-error hover:text-error'
									: 'text-surface hover:opacity-90'}"
							>
								{isFollowing ? 'Suivi ✓' : 'Suivre'}
							</button>
						{/if}
					</div>
				{:else}
					<!-- Panneau de personnalisation & infos -->
					<div class="mx-auto mt-6 max-w-xl space-y-4 border-t border-border pt-5 text-left">
						<div class="space-y-3.5 rounded-lg border border-border bg-background/70 p-4">
							<p class="text-[11px] font-bold uppercase tracking-wider text-text-muted">
								Apparence du profil
							</p>

							<!-- Bannière -->
							<div class="space-y-1.5">
								<span class="block text-xs font-bold text-text">Bannière</span>
								<div class="flex flex-wrap gap-1.5">
									{#each BANNER_PRESETS as preset}
										<button
											type="button"
											onclick={() => {
												draft.bannerPreset = preset.id;
												draft.bannerUrl = '';
												bannerError = false;
											}}
											class="rounded-md border px-2.5 py-1 text-xs font-bold transition {!draft.bannerUrl &&
											draft.bannerPreset === preset.id
												? 'border-text bg-text text-surface'
												: 'border-border bg-surface text-text-muted hover:text-text'}"
										>
											{preset.label}
										</button>
									{/each}
								</div>
								<input
									type="url"
									bind:value={draft.bannerUrl}
									oninput={() => (bannerError = false)}
									placeholder="Ou coller l'URL d'une image de bannière…"
									class="mt-1 w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-text outline-none focus:border-text"
								/>
								{#if bannerError}
									<p class="text-[11px] font-bold text-error">
										Impossible de charger cette image de bannière.
									</p>
								{/if}
							</div>

							<!-- Avatar -->
							<div class="space-y-1">
								<span class="block text-xs font-bold text-text">Photo de profil (URL)</span>
								<input
									type="url"
									bind:value={draft.avatarUrl}
									oninput={() => (avatarError = false)}
									placeholder="https://… (laisser vide pour tes initiales)"
									class="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-text outline-none focus:border-text"
								/>
								{#if avatarError}
									<p class="text-[11px] font-bold text-error">
										Impossible de charger cette photo de profil.
									</p>
								{/if}
							</div>

							<!-- Fond de page & Typographie -->
							<div class="grid gap-3 pt-1 sm:grid-cols-2">
								<div class="space-y-1.5">
									<span class="block text-xs font-bold text-text">Fond de page</span>
									<div class="flex flex-wrap gap-1.5">
										{#each BACKGROUND_PRESETS as bg}
											<button
												type="button"
												onclick={() => (draft.pageBackground = bg.id)}
												class="rounded-md border px-2.5 py-1 text-xs font-bold transition {draft.pageBackground ===
												bg.id
													? 'border-text bg-text text-surface'
													: 'border-border bg-surface text-text-muted hover:text-text'}"
											>
												{bg.label}
											</button>
										{/each}
									</div>
								</div>

								<div class="space-y-1.5">
									<span class="block text-xs font-bold text-text">Typographie</span>
									<div class="flex flex-wrap gap-1.5">
										{#each FONT_PRESETS as font}
											<button
												type="button"
												onclick={() => (draft.fontStyle = font.id)}
												class="rounded-md border px-2.5 py-1 text-xs font-bold transition {draft.fontStyle ===
												font.id
													? 'border-text bg-text text-surface'
													: 'border-border bg-surface text-text-muted hover:text-text'}"
											>
												<span
													class="mr-1 {font.id === 'editorial'
														? 'font-serif'
														: font.id === 'tech'
															? 'font-mono'
															: 'font-sans'}"
												>
													{font.sample}
												</span>
												{font.label}
											</button>
										{/each}
									</div>
								</div>
							</div>

							<!-- Couleur d'accent -->
							<div class="flex items-center justify-between pt-1">
								<span class="text-xs font-bold text-text">Couleur d'accent</span>
								<div class="flex items-center gap-2">
									{#each ACCENT_PRESETS as color}
										<button
											type="button"
											title={color.label}
											onclick={() => (draft.accentColor = color.hex)}
											style="background-color: {color.hex}"
											class="h-6 w-6 rounded-full border-2 transition {draft.accentColor ===
											color.hex
												? 'scale-110 border-text'
												: 'border-surface opacity-75 hover:opacity-100'}"
										></button>
									{/each}
								</div>
							</div>
						</div>

						<!-- Infos personnelles -->
						<div class="grid gap-2.5 sm:grid-cols-2">
							<div>
								<label class="mb-1 block text-xs font-bold text-text-muted" for="edit-name">
									Prénom & Nom
								</label>
								<input
									id="edit-name"
									type="text"
									bind:value={draft.name}
									class="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm font-bold text-text outline-none focus:border-text"
								/>
							</div>
							<div>
								<label class="mb-1 block text-xs font-bold text-text-muted" for="edit-location">
									Ville / Campus
								</label>
								<input
									id="edit-location"
									type="text"
									bind:value={draft.location}
									class="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-text outline-none focus:border-text"
								/>
							</div>
						</div>

						<div class="grid gap-2.5 sm:grid-cols-2">
							<div>
								<label class="mb-1 block text-xs font-bold text-text-muted" for="edit-role">
									Filière / Rôle
								</label>
								<input
									id="edit-role"
									type="text"
									bind:value={draft.role}
									class="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-text outline-none focus:border-text"
								/>
							</div>
							<div>
								<label class="mb-1 block text-xs font-bold text-text-muted" for="edit-status">
									Badge de statut
								</label>
								<select
									id="edit-status"
									bind:value={draft.statusBadge}
									class="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-text outline-none focus:border-text"
								>
									{#each STATUS_PRESETS as status}
										<option value={status}>{status || 'Aucun badge'}</option>
									{/each}
								</select>
							</div>
						</div>

						<div>
							<label class="mb-1 block text-xs font-bold text-text-muted" for="edit-bio">
								Bio courte
							</label>
							<textarea
								id="edit-bio"
								rows="2"
								bind:value={draft.bio}
								class="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-sm text-text outline-none focus:border-text"
							></textarea>
						</div>
					</div>
				{/if}
			</div>

			<!-- Onglets About me / Blog / CV -->
			<div class="border-y border-border bg-background/60 px-6 py-3 sm:px-10">
				<div
					class="grid grid-cols-3 overflow-hidden rounded-lg border border-border bg-surface text-sm font-bold"
					role="tablist"
				>
					{#each [
						{ id: 'about', label: 'About me' },
						{ id: 'blog', label: `Blog (${ownPosts.length})` },
						{ id: 'cv', label: 'CV' }
					] as tab, i}
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === tab.id}
							onclick={() => (activeTab = tab.id as ProfileTab)}
							style={activeTab === tab.id ? `background-color: ${display.accentColor}` : ''}
							class="py-2 text-center transition {i === 1 ? 'border-x border-border' : ''} {activeTab ===
							tab.id
								? 'text-surface'
								: 'text-text-muted hover:bg-background hover:text-text'}"
						>
							{tab.label}
						</button>
					{/each}
				</div>
			</div>

			<!-- Contenu de l'onglet actif -->
			<div class="p-6 sm:p-10">
				{#if activeTab === 'about'}
					<!-- ONGLET ABOUT ME -->
					{#if isEditing}
						<section class="space-y-6">
							<div class="flex items-center justify-between border-b border-border pb-3">
								<div>
									<span class="text-[11px] text-text-muted">
										<i>Espace créatif</i>
									</span>
								</div>
								<button
									type="button"
									onclick={() => (aboutPreview = !aboutPreview)}
									class="rounded-md border border-border bg-background px-3 py-1 text-xs font-bold text-text transition hover:border-text"
								>
									{aboutPreview ? 'Revenir à l’édition' : 'Aperçu'}
								</button>
							</div>

							{#if aboutPreview}
								<div class="space-y-5 rounded-lg border border-dashed border-border p-5">
									{#if draft.about.imageUrl.trim() && !aboutImageError}
										<img
											src={draft.about.imageUrl}
											alt="Visuel de présentation"
											class="max-h-64 w-full rounded-lg border border-border object-cover"
										/>
									{/if}
									<div class="space-y-3 text-sm leading-relaxed text-text/90">
										{#each draft.about.content.split('\n') as line}
											{#if line.startsWith('# ')}
												<h2 class="text-xl font-bold text-text {headingFontClass}">
													{line.slice(2)}
												</h2>
											{:else if line.startsWith('## ')}
												<h3 class="pt-2 text-base font-bold text-text {headingFontClass}">
													{line.slice(3)}
												</h3>
											{:else if line.startsWith('> ')}
												<blockquote
													class="border-l-2 pl-3 italic text-text-muted"
													style="border-color: {display.accentColor}"
												>
													{line.slice(2)}
												</blockquote>
											{:else if line.startsWith('• ')}
												<p class="pl-3">• {line.slice(2)}</p>
											{:else if line.trim()}
												<p>{line}</p>
											{/if}
										{/each}
									</div>
								</div>
							{:else}
								<!-- Visuel optionnel -->
								<div class="space-y-1">
									<label class="block text-xs font-bold text-text-muted" for="about-img">
										Image d'en-tête (optionnel)
									</label>
									<input
										id="about-img"
										type="url"
										bind:value={draft.about.imageUrl}
										oninput={() => (aboutImageError = false)}
										placeholder="https://… (photo de projet, moodboard, espace de travail)"
										class="w-full rounded-md border border-border bg-background px-3 py-1.5 text-xs text-text outline-none focus:border-text"
									/>
									{#if aboutImageError}
										<p class="text-[11px] font-bold text-error">
											Impossible de charger cette image.
										</p>
									{/if}
								</div>

								<!-- Éditeur libre façon README guidé -->
								<div class="overflow-hidden rounded-lg border border-border bg-background/50">
									<div
										class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-3 py-2 text-xs"
									>
										<div class="flex flex-wrap items-center gap-1">
											<button
												type="button"
												onclick={() => insertAboutFormat('\n# ')}
												class="rounded px-2 py-1 font-bold text-text hover:bg-surface"
												title="Grand titre"
											>
												H1
											</button>
											<button
												type="button"
												onclick={() => insertAboutFormat('\n## ')}
												class="rounded px-2 py-1 font-bold text-text hover:bg-surface"
												title="Sous-titre"
											>
												H2
											</button>
											<button
												type="button"
												onclick={() => insertAboutFormat('\n• ')}
												class="rounded px-2 py-1 text-text hover:bg-surface"
												title="Liste à puces"
											>
												- Liste
											</button>
											<button
												type="button"
												onclick={() => insertAboutFormat('\n> ')}
												class="rounded px-2 py-1 text-text hover:bg-surface"
												title="Citation"
											>
												“ Citation
											</button>
										</div>

										<!-- Blocs d'aide rapides -->
										<div class="flex flex-wrap items-center gap-1">
											<button
												type="button"
												onclick={() =>
													appendSnippet(
														"## En ce moment\n• Je travaille sur…\n• J'apprends…"
													)}
												class="rounded border border-border bg-surface px-2 py-0.5 text-[11px] font-bold text-text-muted hover:text-text"
											>
												+ En ce moment
											</button>
											<button
												type="button"
												onclick={() =>
													appendSnippet(
														'## Me contacter\nN’hésite pas à m’écrire pour un projet ou une opportunité !'
													)}
												class="rounded border border-border bg-surface px-2 py-0.5 text-[11px] font-bold text-text-muted hover:text-text"
											>
												+ Contact
											</button>
										</div>
									</div>

									<textarea
										bind:this={aboutTextarea}
										bind:value={draft.about.content}
										rows="10"
										placeholder="Commence à écrire ta présentation (utilise # pour un titre, ## pour un sous-titre, • pour une liste)…"
										class="w-full resize-y bg-transparent p-4 text-sm leading-relaxed text-text outline-none placeholder:text-text-muted/60"
									></textarea>
								</div>

								<!-- Bloc optionnel : Projet à la une -->
								{#if draft.about.featuredProject}
									<div class="space-y-2.5 rounded-lg border border-border bg-background/60 p-4">
										<div class="flex items-center justify-between">
											<span
												class="text-[11px] font-bold uppercase tracking-wider"
												style="color: {display.accentColor}"
											>
												Projet à la une (optionnel)
											</span>
											<button
												type="button"
												onclick={removeFeaturedProject}
												class="text-xs font-bold text-error hover:underline"
											>
												Retirer ce bloc
											</button>
										</div>
										<input
											type="text"
											bind:value={draft.about.featuredProject.title}
											placeholder="Nom du projet mis en avant"
											class="w-full rounded-md border border-border bg-surface px-3 py-1.5 text-sm font-bold text-text outline-none focus:border-text"
										/>
										<textarea
											rows="2"
											bind:value={draft.about.featuredProject.description}
											placeholder="Courte description du projet…"
											class="w-full resize-none rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-text outline-none focus:border-text"
										></textarea>
										<div class="flex flex-wrap items-center gap-1.5">
											{#each draft.about.featuredProject.tags as tag}
												<span
													class="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-bold text-text"
												>
													#{tag}
													<button
														type="button"
														onclick={() => removeProjectTag(tag)}
														class="text-error"
													>
														×
													</button>
												</span>
											{/each}
											<input
												type="text"
												bind:value={newProjectTag}
												onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), addProjectTag())}
												placeholder="+ tag (Entrée)"
												class="w-28 rounded-md border border-border bg-surface px-2 py-0.5 text-xs text-text outline-none focus:border-text"
											/>
										</div>
									</div>
								{:else}
									<button
										type="button"
										onclick={enableFeaturedProject}
										class="w-full rounded-lg border border-dashed border-border bg-background/40 py-3 text-xs font-bold text-text-muted transition hover:border-text hover:text-text"
									>
										+ Ajouter un bloc « Projet à la une » (optionnel)
									</button>
								{/if}
							{/if}
						</section>
					{:else}
						<!-- Mode lecture About me -->
						<section class="space-y-6">
							{#if display.about.imageUrl.trim() && !aboutImageError}
								<img
									src={display.about.imageUrl}
									alt="Visuel de présentation"
									onerror={() => (aboutImageError = true)}
									class="max-h-72 w-full rounded-lg border border-border object-cover"
								/>
							{/if}

							{#if display.about.content.trim()}
								<div class="space-y-3 text-sm leading-relaxed text-text/90">
									{#each display.about.content.split('\n') as line}
										{#if line.startsWith('# ')}
											<h2 class="text-xl font-bold text-text {headingFontClass}">
												{line.slice(2)}
											</h2>
										{:else if line.startsWith('## ')}
											<h3 class="pt-2 text-base font-bold text-text {headingFontClass}">
												{line.slice(3)}
											</h3>
										{:else if line.startsWith('> ')}
											<blockquote
												class="border-l-2 pl-3 italic text-text-muted"
												style="border-color: {display.accentColor}"
											>
												{line.slice(2)}
											</blockquote>
										{:else if line.startsWith('• ')}
											<p class="pl-3">• {line.slice(2)}</p>
										{:else if line.trim()}
											<p>{line}</p>
										{/if}
									{/each}
								</div>
							{:else}
								<p class="text-sm italic text-text-muted">
									Aucune présentation renseignée pour le moment.
								</p>
							{/if}

							<!-- Projet mis en avant -->
							{#if display.about.featuredProject && display.about.featuredProject.title.trim()}
								<div class="rounded-lg border border-border bg-background/60 p-5">
									<span
										class="text-[11px] font-bold uppercase tracking-wider"
										style="color: {display.accentColor}"
									>
										Projet à la une
									</span>
									<h3 class="mt-1 text-base font-bold text-text {headingFontClass}">
										{display.about.featuredProject.title}
									</h3>
									{#if display.about.featuredProject.description}
										<p class="mt-1.5 text-sm text-text-muted">
											{display.about.featuredProject.description}
										</p>
									{/if}
									{#if display.about.featuredProject.tags.length > 0}
										<div class="mt-3 flex flex-wrap gap-1.5">
											{#each display.about.featuredProject.tags as tag}
												<span
													style="color: {display.accentColor}"
													class="rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-bold"
												>
													#{tag}
												</span>
											{/each}
										</div>
									{/if}
								</div>
							{/if}

							<!-- Liens externes -->
							<div class="flex flex-wrap items-center gap-2 border-t border-border pt-5">
								<span class="mr-1 text-xs font-bold text-text-muted">Liens :</span>
								{#each display.links as link}
									<a
										href={link.url}
										target="_blank"
										rel="noopener noreferrer"
										style="color: {display.accentColor}"
										class="rounded-md border border-border bg-background px-3 py-1 text-xs font-bold transition hover:border-text"
									>
										↗ {link.label}
									</a>
								{/each}
							</div>
						</section>
					{/if}
				{:else if activeTab === 'blog'}
					<!-- ONGLET BLOG -->
					<section class="space-y-4">
						<div class="flex gap-1.5">
							{#each [
								{ id: 'all', label: 'Tout' },
								{ id: 'article', label: 'Articles' },
								{ id: 'note', label: 'Notes' }
							] as filter}
								<button
									type="button"
									onclick={() => (blogFilter = filter.id as BlogFilter)}
									style={blogFilter === filter.id
										? `background-color: ${display.accentColor}; border-color: ${display.accentColor}`
										: ''}
									class="rounded-md border px-3 py-1 text-xs font-bold transition {blogFilter ===
									filter.id
										? 'text-surface'
										: 'border-border bg-background text-text-muted hover:text-text'}"
								>
									{filter.label}
								</button>
							{/each}
						</div>

						{#if filteredPosts.length === 0}
							<div
								class="rounded-lg border border-dashed border-border bg-background/50 px-6 py-10 text-center"
							>
								<p class="text-sm font-bold text-text">Aucune publication dans cette catégorie.</p>
								<p class="mt-1 text-xs text-text-muted">
									Utilise le bouton « + Créer » dans la barre du haut pour publier une note ou un
									article.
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
								class="mb-4 border-b border-border pb-2 text-xs font-bold uppercase tracking-wider"
								style="color: {display.accentColor}"
							>
								Formation
							</h2>

							{#if isEditing}
								<div
									class="mb-4 grid gap-2 rounded-lg border border-border bg-background/60 p-3 sm:grid-cols-2"
								>
									<input
										type="text"
										bind:value={newEdu.title}
										placeholder="Diplôme / Formation *"
										class="rounded border border-border bg-surface px-2.5 py-1 text-xs text-text outline-none"
									/>
									<input
										type="text"
										bind:value={newEdu.place}
										placeholder="Établissement"
										class="rounded border border-border bg-surface px-2.5 py-1 text-xs text-text outline-none"
									/>
									<input
										type="text"
										bind:value={newEdu.period}
										placeholder="Période (ex. 2024 — 2026)"
										class="rounded border border-border bg-surface px-2.5 py-1 text-xs text-text outline-none"
									/>
									<button
										type="button"
										onclick={() => addCvEntry('education')}
										style="background-color: {display.accentColor}"
										class="rounded px-3 py-1 text-xs font-bold text-surface"
									>
										+ Ajouter une formation
									</button>
								</div>
							{/if}

							<div class="space-y-4">
								{#each display.cv.education as item (item.id)}
									<div class="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
										<div>
											<h3 class="text-sm font-bold text-text {headingFontClass}">{item.title}</h3>
											<p class="text-xs font-bold text-text-muted">{item.place}</p>
											{#if item.details}
												<p class="mt-1 text-xs leading-relaxed text-text/85">{item.details}</p>
											{/if}
										</div>
										<div class="flex shrink-0 items-center gap-2">
											<span class="text-xs font-bold text-text-muted">{item.period}</span>
											{#if isEditing}
												<button
													type="button"
													onclick={() => removeCvEntry('education', item.id)}
													class="text-xs font-bold text-error hover:underline"
												>
													×
												</button>
											{/if}
										</div>
									</div>
								{/each}
							</div>
						</div>

						<!-- Expériences -->
						<div>
							<h2
								class="mb-4 border-b border-border pb-2 text-xs font-bold uppercase tracking-wider"
								style="color: {display.accentColor}"
							>
								Expériences & Projets
							</h2>

							{#if isEditing}
								<div
									class="mb-4 grid gap-2 rounded-lg border border-border bg-background/60 p-3 sm:grid-cols-2"
								>
									<input
										type="text"
										bind:value={newExp.title}
										placeholder="Poste / Projet *"
										class="rounded border border-border bg-surface px-2.5 py-1 text-xs text-text outline-none"
									/>
									<input
										type="text"
										bind:value={newExp.place}
										placeholder="Entreprise / Asso"
										class="rounded border border-border bg-surface px-2.5 py-1 text-xs text-text outline-none"
									/>
									<input
										type="text"
										bind:value={newExp.period}
										placeholder="Période (ex. Été 2025)"
										class="rounded border border-border bg-surface px-2.5 py-1 text-xs text-text outline-none"
									/>
									<button
										type="button"
										onclick={() => addCvEntry('experiences')}
										style="background-color: {display.accentColor}"
										class="rounded px-3 py-1 text-xs font-bold text-surface"
									>
										+ Ajouter une expérience
									</button>
								</div>
							{/if}

							<div class="space-y-4">
								{#each display.cv.experiences as item (item.id)}
									<div class="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
										<div>
											<h3 class="text-sm font-bold text-text {headingFontClass}">{item.title}</h3>
											<p class="text-xs font-bold text-text-muted">{item.place}</p>
											{#if item.details}
												<p class="mt-1 text-xs leading-relaxed text-text/85">{item.details}</p>
											{/if}
										</div>
										<div class="flex shrink-0 items-center gap-2">
											<span class="text-xs font-bold text-text-muted">{item.period}</span>
											{#if isEditing}
												<button
													type="button"
													onclick={() => removeCvEntry('experiences', item.id)}
													class="text-xs font-bold text-error hover:underline"
												>
													×
												</button>
											{/if}
										</div>
									</div>
								{/each}
							</div>
						</div>

						<!-- Compétences -->
						<div>
							<h2
								class="mb-3 border-b border-border pb-2 text-xs font-bold uppercase tracking-wider"
								style="color: {display.accentColor}"
							>
								Compétences
							</h2>

							{#if isEditing}
								<div class="mb-3 flex gap-2">
									<input
										type="text"
										bind:value={newSkill}
										onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
										placeholder="Ajouter une compétence (ex. Python)…"
										class="flex-1 rounded-md border border-border bg-background px-3 py-1.5 text-xs text-text outline-none focus:border-text"
									/>
									<button
										type="button"
										onclick={addSkill}
										style="background-color: {display.accentColor}"
										class="rounded-md px-3 py-1.5 text-xs font-bold text-surface"
									>
										+ Ajouter
									</button>
								</div>
							{/if}

							<div class="flex flex-wrap gap-2">
								{#each display.cv.skills as skill}
									<span
										class="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1 text-xs font-bold text-text"
									>
										{skill}
										{#if isEditing}
											<button
												type="button"
												onclick={() => removeSkill(skill)}
												class="text-error hover:opacity-75"
												aria-label="Supprimer {skill}"
											>
												×
											</button>
										{/if}
									</span>
								{/each}
							</div>
						</div>
					</section>
				{/if}
			</div>
		</div>
	</main>

	{#if showLeaveWarning}
		<div class="fixed inset-0 z-50 flex items-center justify-center bg-text/40 p-4">
			<div class="w-full max-w-sm rounded-xl border border-border bg-surface p-5 shadow-xl">
				<h3 class="text-sm font-bold text-text">Modifications non enregistrées</h3>
				<p class="mt-1.5 text-xs leading-relaxed text-text-muted">
					Si tu quittes maintenant, tes changements sur ton profil seront perdus.
				</p>
				<div class="mt-4 flex justify-end gap-2">
					<button
						type="button"
						onclick={() => {
							showLeaveWarning = false;
							pendingPath = null;
						}}
						class="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-bold text-text hover:border-text"
					>
						Continuer l'édition
					</button>
					<button
						type="button"
						onclick={confirmLeave}
						class="rounded-md bg-error px-3 py-1.5 text-xs font-bold text-surface hover:opacity-90"
					>
						Quitter sans enregistrer
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>