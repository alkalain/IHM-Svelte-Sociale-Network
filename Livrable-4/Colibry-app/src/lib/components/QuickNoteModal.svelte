<script lang="ts">
	import { postsStore } from '#lib/posts.svelte';

	let { open = $bindable(false), onPublished }: { open: boolean; onPublished?: () => void } =
		$props();

	const MAX_CHARS = 500;

	let content = $state('');
	let showImageInput = $state(false);
	let showLinkInput = $state(false);
	let imageUrl = $state('');
	let linkUrl = $state('');

	let remaining = $derived(MAX_CHARS - content.length);
	let canPublish = $derived(content.trim().length > 0 && remaining >= 0);

	function close() {
		open = false;
	}

	function removeImage() {
		imageUrl = '';
		showImageInput = false;
	}

	function removeLink() {
		linkUrl = '';
		showLinkInput = false;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && open) close();
	}

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!canPublish) return;

		postsStore.addPost({
			type: 'note',
			content,
			imageUrl: showImageInput ? imageUrl : undefined,
			linkUrl: showLinkInput ? linkUrl : undefined
		});

		content = '';
		removeImage();
		removeLink();
		open = false;
		onPublished?.();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-text/45 p-4 backdrop-blur-[2px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="quick-note-title"
	>
		<button
			type="button"
			class="fixed inset-0 cursor-default"
			aria-label="Fermer la fenêtre"
			onclick={close}
		></button>

		<form
			onsubmit={handleSubmit}
			class="relative z-10 w-full max-w-xl rounded-2xl border border-border bg-surface shadow-xl"
		>
			<!-- Header -->
			<div class="flex items-center justify-between border-b border-border px-5 py-3.5">
				<h2 id="quick-note-title" class="text-base font-bold text-text">Nouvelle note</h2>
				<button
					type="button"
					onclick={close}
					aria-label="Fermer"
					class="flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition hover:bg-background hover:text-text"
				>
					✕
				</button>
			</div>

			<!-- Body -->
			<div class="p-5">
				<div class="flex gap-3.5">
					<div
						class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-sm font-bold text-accent"
					>
						{postsStore.currentUser.name.slice(0, 2).toUpperCase()}
					</div>

					<div class="flex-1">
						<div class="mb-1 flex items-baseline gap-2">
							<span class="text-sm font-bold text-text">{postsStore.currentUser.name}</span>
							<span class="text-xs text-text-muted">{postsStore.currentUser.handle}</span>
						</div>

						<textarea
							bind:value={content}
							rows="5"
							maxlength={MAX_CHARS}
							placeholder="Partage une idée rapide, une avancée de projet, une ressource..."
							class="w-full resize-none border-0 bg-transparent p-0 text-base text-text placeholder:text-text-muted/70 focus:ring-0"
						></textarea>

						{#if showImageInput}
							<div class="relative mt-3 rounded-xl border border-border bg-background/60 p-3">
								<div class="mb-1.5 flex items-center justify-between">
									<label for="note-image" class="text-xs font-bold text-text-muted">
										Image
									</label>
									<button
										type="button"
										onclick={removeImage}
										aria-label="Supprimer l'image"
										class="flex h-6 w-6 items-center justify-center rounded-full text-xs text-text-muted transition hover:bg-surface hover:text-error"
									>
										✕
									</button>
								</div>
								<input
									id="note-image"
									type="url"
									bind:value={imageUrl}
									placeholder="https://exemple.com/mon-projet.png"
									class="w-full rounded-lg border-border bg-surface px-3 py-1.5 text-sm text-text focus:border-accent focus:ring-accent"
								/>
								{#if imageUrl.trim()}
									<img
										src={imageUrl}
										alt="Aperçu"
										class="mt-2.5 max-h-48 w-full rounded-lg border border-border object-cover"
									/>
								{/if}
							</div>
						{/if}

						{#if showLinkInput}
							<div class="relative mt-3 rounded-xl border border-accent/25 bg-accent/5 p-3">
								<div class="mb-1.5 flex items-center justify-between">
									<label for="note-link" class="text-xs font-bold text-accent">
										Lien externe (GitHub, portfolio, article...)
									</label>
									<button
										type="button"
										onclick={removeLink}
										aria-label="Supprimer le lien"
										class="flex h-6 w-6 items-center justify-center rounded-full text-xs text-text-muted transition hover:bg-surface hover:text-error"
									>
										✕
									</button>
								</div>
								<input
									id="note-link"
									type="url"
									bind:value={linkUrl}
									placeholder="https://github.com/..."
									class="w-full rounded-lg border-accent/30 bg-surface px-3 py-1.5 text-sm text-accent focus:border-accent focus:ring-accent"
								/>
							</div>
						{/if}
					</div>
				</div>
			</div>

			<!-- Footer -->
			<div
				class="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3"
			>
				<div class="flex items-center gap-2">
					<button
						type="button"
						onclick={() => (showImageInput = true)}
						disabled={showImageInput}
						class="rounded-full border px-3 py-1 text-xs font-bold transition {showImageInput
							? 'border-accent/40 bg-accent/10 text-accent opacity-70'
							: 'border-border bg-background/70 text-text-muted hover:border-accent hover:text-accent'}"
					>
						+ Image
					</button>
					<button
						type="button"
						onclick={() => (showLinkInput = true)}
						disabled={showLinkInput}
						class="rounded-full border px-3 py-1 text-xs font-bold transition {showLinkInput
							? 'border-accent/40 bg-accent/10 text-accent opacity-70'
							: 'border-border bg-background/70 text-text-muted hover:border-accent hover:text-accent'}"
					>
						+ Lien
					</button>
				</div>

				<div class="flex items-center gap-3">
					<span class="text-xs {remaining < 40 ? 'font-bold text-error' : 'text-text-muted'}">
						{content.length}/{MAX_CHARS}
					</span>
					<button
						type="submit"
						disabled={!canPublish}
						class="rounded-full bg-primary px-5 py-1.5 text-sm font-bold text-surface transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
					>
						Publier
					</button>
				</div>
			</div>
		</form>
	</div>
{/if}