<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { postsStore } from '#lib/posts.svelte';

	const DRAFT_KEY = 'colibry_article_draft_v1';

	interface ArticleDraft {
		title: string;
		subtitle: string;
		content: string;
		coverImage: string;
		tags: string[];
	}

	function loadDraft(): ArticleDraft | null {
		if (!browser) return null;
		try {
			const raw = localStorage.getItem(DRAFT_KEY);
			return raw ? JSON.parse(raw) : null;
		} catch {
			return null;
		}
	}

	const savedDraft = loadDraft();

	let title = $state(savedDraft?.title ?? '');
	let subtitle = $state(savedDraft?.subtitle ?? '');
	let content = $state(savedDraft?.content ?? '');
	let coverImage = $state(savedDraft?.coverImage ?? '');
	let showCoverInput = $state(Boolean(savedDraft?.coverImage));

	let tags = $state<string[]>(savedDraft?.tags ?? ['Projet']);
	let tagInput = $state('');
	let addingTag = $state(false);

	let previewMode = $state(false);
	let textareaEl = $state<HTMLTextAreaElement | null>(null);
	let draftStatus = $state<'idle' | 'saving' | 'saved'>(savedDraft ? 'saved' : 'idle');
	let isPublishing = $state(false);
	let coverStatus = $state<'idle' | 'loading' | 'loaded' | 'error'>(
		savedDraft?.coverImage ? 'loading' : 'idle'
	);

	// Undo / Redo history for the article content
	let history = $state<string[]>([savedDraft?.content ?? '']);
	let historyIndex = $state(0);
	let historyTimer: ReturnType<typeof setTimeout> | null = null;

	let canUndo = $derived(historyIndex > 0);
	let canRedo = $derived(historyIndex < history.length - 1);
	let canPublish = $derived(title.trim().length > 0 && content.trim().length > 0);
	let hasAnyContent = $derived(
		Boolean(title.trim() || subtitle.trim() || content.trim() || coverImage.trim())
	);
	let wordCount = $derived(content.trim() ? content.trim().split(/\s+/).length : 0);

	// Auto-save draft to localStorage whenever fields change
	$effect(() => {
		if (!browser) return;
		const draft: ArticleDraft = { title, subtitle, content, coverImage, tags };
		const hasContent = Boolean(
			title.trim() || subtitle.trim() || content.trim() || coverImage.trim()
		);

		if (!hasContent) {
			localStorage.removeItem(DRAFT_KEY);
			draftStatus = 'idle';
			return;
		}

		localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
		draftStatus = 'saving';

		const timer = setTimeout(() => {
			draftStatus = 'saved';
		}, 450);

		return () => clearTimeout(timer);
	});

	$effect(() => {
		coverStatus = coverImage.trim() ? 'loading' : 'idle';
	});

	function pushHistory(snapshot: string) {
		if (history[historyIndex] === snapshot) return;
		const next = history.slice(0, historyIndex + 1);
		next.push(snapshot);
		if (next.length > 50) next.shift();
		history = next;
		historyIndex = history.length - 1;
	}

	function handleContentInput() {
		if (historyTimer) clearTimeout(historyTimer);
		historyTimer = setTimeout(() => {
			pushHistory(content);
		}, 350);
	}

	function undo() {
		if (!canUndo) return;
		if (historyTimer) clearTimeout(historyTimer);
		// Save any unrecorded typing before stepping back
		if (content !== history[historyIndex]) {
			pushHistory(content);
		}
		historyIndex -= 1;
		content = history[historyIndex];
		textareaEl?.focus();
	}

	function redo() {
		if (!canRedo) return;
		if (historyTimer) clearTimeout(historyTimer);
		historyIndex += 1;
		content = history[historyIndex];
		textareaEl?.focus();
	}

	function handleEditorKeydown(e: KeyboardEvent) {
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
			e.preventDefault();
			if (e.shiftKey) {
				redo();
			} else {
				undo();
			}
		} else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
			e.preventDefault();
			redo();
		}
	}

	function clearDraft() {
		title = '';
		subtitle = '';
		content = '';
		coverImage = '';
		showCoverInput = false;
		tags = ['Projet'];
		history = [''];
		historyIndex = 0;
		if (browser) localStorage.removeItem(DRAFT_KEY);
		draftStatus = 'idle';
	}

	function removeCover() {
		coverImage = '';
		showCoverInput = false;
	}

	function addTag() {
		const cleaned = tagInput.trim().replace(/^#/, '');
		if (cleaned && !tags.includes(cleaned) && tags.length < 5) {
			tags = [...tags, cleaned];
		}
		tagInput = '';
		addingTag = false;
	}

	function removeTag(tagToRemove: string) {
		tags = tags.filter((t) => t !== tagToRemove);
	}

	function handleTagKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ',') {
			e.preventDefault();
			addTag();
		} else if (e.key === 'Escape') {
			tagInput = '';
			addingTag = false;
		}
	}

	function applyHeading(level: 1 | 2 | 3) {
		if (!textareaEl) return;
		pushHistory(content);

		const start = textareaEl.selectionStart;
		const lineStart = content.lastIndexOf('\n', start - 1) + 1;
		const lineEndIndex = content.indexOf('\n', start);
		const lineEnd = lineEndIndex === -1 ? content.length : lineEndIndex;

		const currentLine = content.slice(lineStart, lineEnd);
		const prefix = '#'.repeat(level) + ' ';

		let newLine: string;
		if (currentLine.startsWith(prefix)) {
			newLine = currentLine.slice(prefix.length);
		} else {
			const stripped = currentLine.replace(/^#{1,3}\s+/, '');
			newLine = prefix + (stripped || `Titre ${level}`);
		}

		content = content.slice(0, lineStart) + newLine + content.slice(lineEnd);
		pushHistory(content);

		requestAnimationFrame(() => {
			if (!textareaEl) return;
			textareaEl.focus();
			const cursorPos = lineStart + newLine.length;
			textareaEl.setSelectionRange(cursorPos, cursorPos);
		});
	}

	function insertFormat(prefix: string, suffix = '', placeholder = 'texte') {
		if (!textareaEl) return;
		pushHistory(content);

		const start = textareaEl.selectionStart;
		const end = textareaEl.selectionEnd;
		const selected = content.slice(start, end) || placeholder;
		content = content.slice(0, start) + prefix + selected + suffix + content.slice(end);
		pushHistory(content);

		requestAnimationFrame(() => {
			if (!textareaEl) return;
			textareaEl.focus();
			textareaEl.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
		});
	}

	async function handlePublish() {
		if (!canPublish || isPublishing) return;
		isPublishing = true;

		// Petit délai pour un retour visuel fluide (prêt pour le futur appel API)
		await new Promise((r) => setTimeout(r, 450));

		postsStore.addPost({
			type: 'article',
			title,
			subtitle,
			content,
			tags,
			imageUrl: coverImage || undefined
		});
		clearDraft();
		postsStore.notify('Article publié sur ton fil !', 'success');
		goto('/');
	}
</script>

<svelte:head>
	<title>Nouvel article — Colibry</title>
</svelte:head>

<div class="min-h-screen bg-background pb-24">
	<!-- Sticky Editor Top Bar -->
	<header class="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
		<div class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
			<!-- Left: Back + Draft status -->
			<div class="flex items-center gap-3">
				<a
					href="/"
					onclick={() => {
						if (hasAnyContent) postsStore.notify('Brouillon sauvegardé', 'info');
					}}
					class="rounded-full border border-border bg-background px-3 py-1 text-xs font-bold text-text-muted transition hover:border-accent hover:text-accent"
				>
					← Retour au fil
				</a>
				<span class="hidden text-xs text-text-muted sm:inline">
					{#if draftStatus === 'saving'}
						<span class="inline-flex items-center gap-1.5 font-bold text-accent">
							<span class="h-2 w-2 animate-pulse rounded-full bg-accent"></span>
							Enregistrement…
						</span>
					{:else if draftStatus === 'saved'}
						<span class="font-bold text-accent">✓ Brouillon enregistré</span>
					{:else}
						Brouillon
					{/if}
					• {wordCount}
					{wordCount > 1 ? 'mots' : 'mot'}
				</span>
				{#if hasAnyContent}
					<button
						type="button"
						onclick={clearDraft}
						class="hidden text-xs text-text-muted underline decoration-border underline-offset-2 transition hover:text-error sm:inline"
					>
						Effacer
					</button>
				{/if}
			</div>

			<!-- Right: Preview + Publish -->
			<div class="flex items-center gap-2.5">
				<button
					type="button"
					onclick={() => (previewMode = !previewMode)}
					class="rounded-full border px-4 py-1.5 text-sm font-bold transition {previewMode
						? 'border-accent bg-accent text-surface'
						: 'border-accent/40 bg-accent/10 text-accent hover:border-accent hover:bg-accent/15'}"
				>
					{previewMode ? 'Éditer' : 'Aperçu'}
				</button>

				<button
					type="button"
					onclick={handlePublish}
					disabled={!canPublish || isPublishing}
					class="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-1.5 text-sm font-bold text-surface transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
				>
					{#if isPublishing}
						<span
							class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-surface/30 border-t-surface"
						></span>
						Publication…
					{:else}
						Publier
					{/if}
				</button>
			</div>
		</div>

		<!-- Formatting Toolbar (hidden in preview mode) -->
		{#if !previewMode}
			<div class="border-t border-border/70 bg-background/50">
				<div class="mx-auto flex max-w-3xl flex-wrap items-center gap-1 px-4 py-1.5 text-sm">
					<!-- Undo / Redo -->
					<div class="flex items-center gap-0.5">
						<button
							type="button"
							onclick={undo}
							disabled={!canUndo}
							title="Annuler (Ctrl+Z)"
							aria-label="Annuler"
							class="rounded-md px-2 py-1 text-base leading-none text-text-muted transition hover:bg-surface hover:text-text disabled:cursor-not-allowed disabled:opacity-35"
						>
							↶
						</button>
						<button
							type="button"
							onclick={redo}
							disabled={!canRedo}
							title="Rétablir (Ctrl+Y)"
							aria-label="Rétablir"
							class="rounded-md px-2 py-1 text-base leading-none text-text-muted transition hover:bg-surface hover:text-text disabled:cursor-not-allowed disabled:opacity-35"
						>
							↷
						</button>
					</div>

					<span class="mx-1 h-4 w-px bg-border"></span>

					<!-- Heading group H1 / H2 / H3 -->
					<div class="flex items-center rounded-lg border border-border/80 bg-surface p-0.5">
						<button
							type="button"
							onclick={() => applyHeading(1)}
							class="rounded-md px-2 py-0.5 text-xs font-bold text-text-muted transition hover:bg-accent/10 hover:text-accent"
							title="Grand titre (H1)"
						>
							H1
						</button>
						<button
							type="button"
							onclick={() => applyHeading(2)}
							class="rounded-md px-2 py-0.5 text-xs font-bold text-text-muted transition hover:bg-accent/10 hover:text-accent"
							title="Titre de section (H2)"
						>
							H2
						</button>
						<button
							type="button"
							onclick={() => applyHeading(3)}
							class="rounded-md px-2 py-0.5 text-xs font-bold text-text-muted transition hover:bg-accent/10 hover:text-accent"
							title="Sous-titre (H3)"
						>
							H3
						</button>
					</div>

					<span class="mx-1 h-4 w-px bg-border"></span>

					<button
						type="button"
						onclick={() => insertFormat('**', '**', 'texte en gras')}
						class="rounded-md px-2.5 py-1 font-bold text-text-muted hover:bg-surface hover:text-text"
						title="Gras"
					>
						B
					</button>
					<button
						type="button"
						onclick={() => insertFormat('*', '*', 'italique')}
						class="rounded-md px-2.5 py-1 text-text-muted italic hover:bg-surface hover:text-text"
						title="Italique"
					>
						I
					</button>
					<span class="mx-1 h-4 w-px bg-border"></span>
					<button
						type="button"
						onclick={() => insertFormat('[', '](https://)', 'lien')}
						class="rounded-md px-2.5 py-1 text-text-muted hover:bg-surface hover:text-accent"
					>
						Lien
					</button>
					<button
						type="button"
						onclick={() => (showCoverInput = !showCoverInput)}
						class="rounded-md px-2.5 py-1 transition {showCoverInput
							? 'bg-accent/15 font-bold text-accent'
							: 'text-text-muted hover:bg-surface hover:text-accent'}"
					>
						Image
					</button>
					<span class="mx-1 h-4 w-px bg-border"></span>
					<button
						type="button"
						onclick={() => insertFormat('\n- ', '', 'Élément de liste')}
						class="rounded-md px-2.5 py-1 text-text-muted hover:bg-surface hover:text-text"
					>
						• Liste
					</button>
					<button
						type="button"
						onclick={() => insertFormat('\n1. ', '', 'Étape 1')}
						class="rounded-md px-2.5 py-1 text-text-muted hover:bg-surface hover:text-text"
					>
						1. Liste
					</button>
					<button
						type="button"
						onclick={() => insertFormat('\n> ', '', 'Citation')}
						class="rounded-md px-2.5 py-1 text-text-muted hover:bg-surface hover:text-text"
					>
						“ Citation
					</button>
				</div>
			</div>
		{/if}
	</header>

	<!-- Main Writing Sheet -->
	<main class="mx-auto mt-8 max-w-3xl px-4">
		<article class="rounded-2xl border border-border bg-surface px-6 py-10 shadow-sm sm:px-12">
			{#if previewMode}
				<!-- PREVIEW MODE -->
				<div class="space-y-6">
					{#if coverImage.trim()}
						<img
							src={coverImage}
							alt="Couverture de l'article"
							class="max-h-80 w-full rounded-xl border border-border object-cover"
						/>
					{/if}

					<div class="space-y-2">
						<h1 class="text-3xl leading-tight font-bold text-text sm:text-4xl">
							{title || 'Article sans titre'}
						</h1>
						{#if subtitle.trim()}
							<p class="text-lg text-text-muted">{subtitle}</p>
						{/if}
					</div>

					<div class="flex flex-wrap items-center gap-3 border-y border-border py-3 text-sm">
						<span class="font-bold text-text">{postsStore.currentUser.name}</span>
						<span class="text-text-muted">{postsStore.currentUser.role}</span>
						<div class="ml-auto flex flex-wrap gap-1.5">
							{#each tags as tag}
								<span
									class="rounded-full border border-accent/25 bg-accent/10 px-2.5 py-0.5 text-xs font-bold text-accent"
								>
									#{tag}
								</span>
							{/each}
						</div>
					</div>

					<div class="space-y-3 text-base leading-relaxed text-text">
						{#if !content.trim()}
							<p class="text-text-muted italic">Aucun contenu pour le moment.</p>
						{:else}
							{#each content.split('\n') as line}
								{#if line.startsWith('### ')}
									<h3 class="pt-2 text-lg font-bold text-text">{line.slice(4)}</h3>
								{:else if line.startsWith('## ')}
									<h2 class="pt-3 text-xl font-bold text-text">{line.slice(3)}</h2>
								{:else if line.startsWith('# ')}
									<h1 class="pt-4 text-2xl font-bold text-text">{line.slice(2)}</h1>
								{:else if line.startsWith('> ')}
									<blockquote
										class="border-l-4 border-accent bg-accent/5 py-1.5 pl-4 text-text-muted italic"
									>
										{line.slice(2)}
									</blockquote>
								{:else if line.trim() === ''}
									<div class="h-1"></div>
								{:else}
									<p>{line}</p>
								{/if}
							{/each}
						{/if}
					</div>
				</div>
			{:else}
				<!-- EDIT MODE -->
				<div class="space-y-5">
					{#if showCoverInput}
						<div class="rounded-xl border border-border bg-background/60 p-3.5">
							<div class="mb-1.5 flex items-center justify-between">
								<label for="cover-url" class="text-xs font-bold text-text-muted">
									Image de couverture (URL)
								</label>
								<button
									type="button"
									onclick={removeCover}
									aria-label="Supprimer l'image de couverture"
									class="flex h-6 w-6 items-center justify-center rounded-full text-xs text-text-muted transition hover:bg-surface hover:text-error"
								>
									✕
								</button>
							</div>
							<input
								id="cover-url"
								type="url"
								bind:value={coverImage}
								placeholder="https://images.unsplash.com/..."
								class="w-full rounded-lg border-border bg-surface px-3 py-1.5 text-sm text-text focus:border-accent focus:ring-accent"
							/>
							{#if coverImage.trim()}
								{#if coverStatus === 'loading'}
									<div
										class="mt-3 flex h-44 w-full animate-pulse items-center justify-center rounded-lg border border-border bg-background text-xs font-bold text-text-muted"
									>
										Chargement de l'image…
									</div>
								{:else if coverStatus === 'error'}
									<div
										class="mt-3 rounded-lg border border-error/30 bg-error/5 px-3 py-2.5 text-xs font-bold text-error"
									>
										Impossible de charger cette image. Vérifie que le lien pointe bien vers un
										fichier image.
									</div>
								{/if}

								<img
									src={coverImage}
									alt="Aperçu de couverture"
									onload={() => (coverStatus = 'loaded')}
									onerror={() => (coverStatus = 'error')}
									class="mt-3 max-h-60 w-full rounded-lg border border-border object-cover {coverStatus ===
									'loaded'
										? 'block'
										: 'hidden'}"
								/>
							{/if}
						</div>
					{/if}

					<!-- Title -->
					<input
						type="text"
						bind:value={title}
						placeholder="Titre"
						class="w-full border-0 bg-transparent p-0 text-3xl font-bold text-text placeholder:text-text-muted/50 focus:ring-0 sm:text-4xl"
					/>

					<!-- Subtitle -->
					<input
						type="text"
						bind:value={subtitle}
						placeholder="Ajouter un sous-titre... (facultatif)"
						class="w-full border-0 bg-transparent p-0 text-lg text-text-muted placeholder:text-text-muted/50 focus:ring-0"
					/>

					<!-- Author Pill -->
					<div class="flex items-center gap-2 pt-1">
						<span
							class="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-bold text-text"
						>
							<span
								class="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-surface"
							>
								{postsStore.currentUser.name.slice(0, 1)}
							</span>
							{postsStore.currentUser.name}
						</span>
					</div>

					<!-- Tags -->
					<div class="flex flex-wrap items-center gap-2 border-y border-border/80 py-3.5">
						<span class="text-xs font-bold text-text-muted">Tags :</span>

						{#each tags as tag}
							<span
								class="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-bold text-accent"
							>
								#{tag}
								<button
									type="button"
									onclick={() => removeTag(tag)}
									aria-label="Retirer le tag {tag}"
									class="text-accent/60 transition hover:text-error"
								>
									×
								</button>
							</span>
						{/each}

						{#if addingTag}
							<input
								type="text"
								bind:value={tagInput}
								onkeydown={handleTagKeydown}
								onblur={addTag}
								placeholder="ex: Stage, Design..."
								class="w-36 rounded-full border-accent/40 bg-background px-3 py-0.5 text-xs text-text focus:border-accent focus:ring-accent"
							/>
						{:else if tags.length < 5}
							<button
								type="button"
								onclick={() => (addingTag = true)}
								class="rounded-full border border-dashed border-accent/50 px-3 py-1 text-xs font-bold text-accent/80 transition hover:border-accent hover:bg-accent/5 hover:text-accent"
							>
								+ ajouter un tag
							</button>
						{/if}
					</div>

					<!-- Main Content Area -->
					<textarea
						bind:this={textareaEl}
						bind:value={content}
						oninput={handleContentInput}
						onkeydown={handleEditorKeydown}
						rows="14"
						placeholder="Commence à écrire..."
						class="w-full resize-y border-0 bg-transparent p-0 text-base leading-relaxed text-text placeholder:text-text-muted/60 focus:ring-0"
					></textarea>
				</div>
			{/if}
		</article>
	</main>
</div>
