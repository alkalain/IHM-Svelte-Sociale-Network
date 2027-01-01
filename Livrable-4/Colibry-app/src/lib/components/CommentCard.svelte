<script lang="ts">
	import { commentsStore, type Comment } from '#lib/comments.svelte.ts';
	import { postsStore } from '#lib/posts.svelte.ts';

	let {
		comment,
		replyCount,
		onopen,
		mention,
		ondeleted,
		onreply
	}: {
		comment: Comment;
		replyCount?: number;
		onopen?: () => void;
		mention?: string;
		ondeleted?: () => void;
		onreply?: () => void;
	} = $props();

	const liked = $derived((comment.likes ?? []).includes(postsStore.currentUser.name));
	const isMine = $derived(comment.author === postsStore.currentUser.name);

	let editing = $state(false);
	let draft = $state('');

	function startEdit() {
		draft = comment.text;
		editing = true;
	}

	function cancelEdit() {
		editing = false;
	}

	function saveEdit() {
		const text = draft.trim();
		if (!text) return;
		commentsStore.update(comment.id, text);
		editing = false;
	}
</script>

<div
	class="relative rounded-xl border border-border bg-surface p-3 {onopen
		? 'transition hover:border-secondary'
		: ''}"
>
	{#if onopen}
		<button
			type="button"
			onclick={onopen}
			aria-label="Voir le commentaire de {comment.author}"
			class="absolute inset-0 rounded-xl"
		></button>
	{/if}

	<p class="text-sm font-bold">{comment.author}</p>

	{#if editing}
		<form
			onsubmit={(e) => {
				e.preventDefault();
				saveEdit();
			}}
			class="relative z-10 mt-1"
		>
			<input
				bind:value={draft}
				aria-label="Modifier le commentaire"
				onkeydown={(e) => {
					if (e.key === 'Escape') cancelEdit();
				}}
				class="w-full rounded-lg border-border bg-white px-3 py-1.5 text-sm"
			/>
			<div class="mt-2 flex gap-2">
				<button
					type="submit"
					disabled={!draft.trim()}
					class="rounded-full bg-accent px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
				>
					Enregistrer
				</button>
				<button
					type="button"
					onclick={cancelEdit}
					class="rounded-full border border-border px-3 py-1 text-xs font-bold"
				>
					Annuler
				</button>
			</div>
		</form>
	{:else}
		<p class="text-sm">
			{#if mention}<strong>@{mention}</strong>{/if}
			{comment.text}
			{#if comment.editedAt}<span class="text-xs text-text-muted">(modifié)</span>{/if}
		</p>
	{/if}

	<div class="mt-3 flex items-center gap-4 text-xs text-text-muted">
		<button
			type="button"
			onclick={() => commentsStore.toggleLike(comment.id, postsStore.currentUser.name)}
			aria-label={liked ? 'Retirer le like' : 'Aimer ce commentaire'}
			title={liked ? 'Retirer le like' : "J'aime"}
			aria-pressed={liked}
			class="relative z-10 inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition hover:bg-primary/10 hover:text-primary {liked
				? 'text-primary'
				: ''}"
		>
			<svg
				viewBox="0 0 24 24"
				fill={liked ? 'currentColor' : 'none'}
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="size-4"
				aria-hidden="true"
			>
				<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
			</svg>
			{(comment.likes ?? []).length}
		</button>

		{#if replyCount !== undefined || onreply}
			<svelte:element
				this={onreply ? 'button' : 'span'}
				type={onreply ? 'button' : undefined}
				onclick={onreply}
				title={onreply ? 'Répondre' : 'Réponses'}
				class="relative z-10 inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition hover:bg-accent/10 hover:text-accent"
			>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="size-4"
					aria-hidden="true"
				>
					<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 20l1.1-4.9A8.4 8.4 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z" />
				</svg>
				{#if replyCount !== undefined}{replyCount}{/if}
			</svelte:element>
		{/if}

		{#if isMine && !editing}
			<button
				type="button"
				onclick={startEdit}
				class="relative z-10 ml-auto hover:text-accent"
			>
				Modifier
			</button>
			<button
				type="button"
				onclick={() => {
					commentsStore.remove(comment.id);
					ondeleted?.();
				}}
				class="relative z-10 hover:text-error"
			>
				Supprimer
			</button>
		{/if}
	</div>
</div>