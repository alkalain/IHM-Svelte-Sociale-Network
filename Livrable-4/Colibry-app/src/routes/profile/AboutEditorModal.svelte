<script lang="ts">
	let {
		initialHeadline,
		initialContent,
		accentColor,
		onSave,
		onClose
	}: {
		initialHeadline: string;
		initialContent: string;
		accentColor: string;
		onSave: (payload: { headline: string; content: string }) => void;
		onClose: () => void;
	} = $props();

	let headline = $state(initialHeadline);
	let content = $state(initialContent);
	let isPreview = $state(false);
	let showLeaveWarning = $state(false);
	let textareaEl = $state<HTMLTextAreaElement | null>(null);

	let isDirty = $derived(headline !== initialHeadline || content !== initialContent);

	function insertFormat(prefix: string, suffix = '') {
		if (!textareaEl) return;
		const start = textareaEl.selectionStart;
		const end = textareaEl.selectionEnd;
		const selected = content.slice(start, end) || 'texte';
		content = content.slice(0, start) + prefix + selected + suffix + content.slice(end);
	}

	function requestClose() {
		if (isDirty) {
			showLeaveWarning = true;
		} else {
			onClose();
		}
	}

	function handleSave() {
		onSave({ headline: headline.trim(), content: content.trim() });
	}
</script>

<!-- Fond assombri -->
<div
	class="fixed inset-0 z-50 flex items-center justify-center bg-text/45 p-4 backdrop-blur-[2px]"
	role="dialog"
	aria-modal="true"
	aria-label="Modifier la section About me"
>
	<div class="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xl">
		<!-- Barre du haut -->
		<header class="flex items-center justify-between border-b border-border bg-background/60 px-4 py-3">
			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={requestClose}
					class="rounded-md border border-border bg-surface px-3 py-1 text-xs font-bold text-text-muted transition hover:border-text hover:text-text"
				>
					← Retour
				</button>
				<span class="text-xs font-bold text-text-muted">
					{isDirty ? 'Modifications non enregistrées' : 'À jour'}
				</span>
			</div>

			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={() => (isPreview = !isPreview)}
					class="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-bold text-text transition hover:border-text"
				>
					{isPreview ? 'Éditer' : 'Aperçu'}
				</button>
				<button
					type="button"
					onclick={handleSave}
					disabled={!headline.trim() && !content.trim()}
					style="background-color: {accentColor}"
					class="rounded-md px-4 py-1.5 text-xs font-bold text-surface transition hover:opacity-90 disabled:opacity-45"
				>
					Sauvegarder
				</button>
			</div>
		</header>

		<!-- Barre d'outils (en mode édition) -->
		{#if !isPreview}
			<div class="flex flex-wrap items-center gap-1 border-b border-border bg-surface px-4 py-2 text-xs">
				<button
					type="button"
					onclick={() => insertFormat('**', '**')}
					class="rounded border border-transparent px-2 py-1 font-bold text-text hover:border-border hover:bg-background"
					title="Gras"
				>
					G
				</button>
				<button
					type="button"
					onclick={() => insertFormat('*', '*')}
					class="rounded border border-transparent px-2 py-1 italic text-text hover:border-border hover:bg-background"
					title="Italique"
				>
					I
				</button>
				<button
					type="button"
					onclick={() => insertFormat('\n• ')}
					class="rounded border border-transparent px-2 py-1 text-text hover:border-border hover:bg-background"
					title="Liste à puces"
				>
					• Liste
				</button>
				<button
					type="button"
					onclick={() => insertFormat('\n> ')}
					class="rounded border border-transparent px-2 py-1 text-text hover:border-border hover:bg-background"
					title="Citation"
				>
					“ Citation
				</button>
			</div>
		{/if}

		<!-- Corps de l'éditeur -->
		<div class="flex-1 overflow-y-auto p-6">
			{#if isPreview}
				<div class="space-y-4">
					<h2 class="text-2xl font-bold text-text">{headline || 'Sans titre'}</h2>
					<div class="space-y-3 whitespace-pre-line text-sm leading-relaxed text-text/90">
						{content || 'Aucun contenu pour le moment.'}
					</div>
				</div>
			{:else}
				<div class="space-y-4">
					<input
						type="text"
						bind:value={headline}
						placeholder="Titre de ta présentation…"
						class="w-full border-b border-border bg-transparent pb-2 text-xl font-bold text-text outline-none placeholder:text-text-muted/60 focus:border-text"
					/>
					<textarea
						bind:this={textareaEl}
						bind:value={content}
						rows="10"
						placeholder="Parle de ton parcours, de tes projets ou de ce que tu recherches…"
						class="w-full resize-none bg-transparent text-sm leading-relaxed text-text outline-none placeholder:text-text-muted/60"
					></textarea>
				</div>
			{/if}
		</div>
	</div>

	<!-- Modale d'avertissement si on quitte sans enregistrer -->
	{#if showLeaveWarning}
		<div class="fixed inset-0 z-60 flex items-center justify-center bg-text/40 p-4">
			<div class="w-full max-w-sm rounded-xl border border-border bg-surface p-5 shadow-xl">
				<h3 class="text-sm font-bold text-text">Modifications non enregistrées</h3>
				<p class="mt-1.5 text-xs leading-relaxed text-text-muted">
					Si tu quittes maintenant, tes changements sur la section « About me » seront perdus.
				</p>
				<div class="mt-4 flex justify-end gap-2">
					<button
						type="button"
						onclick={() => (showLeaveWarning = false)}
						class="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-bold text-text hover:border-text"
					>
						Continuer l'édition
					</button>
					<button
						type="button"
						onclick={onClose}
						class="rounded-md bg-error px-3 py-1.5 text-xs font-bold text-surface hover:opacity-90"
					>
						Quitter sans enregistrer
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>