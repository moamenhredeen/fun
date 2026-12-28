<script>
	import { resolve } from '$app/paths';
	import { load } from '#lib/progress.js';
	import { puzzles } from '#lib/puzzles.js';
	import ThemeToggle from '#lib/ThemeToggle.svelte';

	/** @param {string} slug */
	function statusText(slug) {
		const status = load(slug)?.status;
		if (status === 'solved') return 'Solved';
		if (status === 'in-progress') return 'In progress';
		return '';
	}
</script>

<svelte:head>
	<title>fun</title>
</svelte:head>

<main class="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
	<header class="flex items-center justify-between">
		<h1 class="text-5xl font-bold tracking-tighter sm:text-6xl">fun</h1>
		<div class="-mr-2.5"><ThemeToggle /></div>
	</header>

	<ul
		class="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:mt-14 sm:gap-x-14 sm:gap-y-16 md:grid-cols-3"
	>
		{#each puzzles as puzzle (puzzle.slug)}
			<li>
				{#if puzzle.built}
					<a href={resolve(`/${puzzle.slug}`)} class="group block text-accent">
						<div class="aspect-square p-[10%]" aria-hidden="true">{@html puzzle.symbol}</div>
						<h2
							class="mt-4 text-xl font-semibold tracking-tight underline-offset-4 group-hover:underline"
						>
							{puzzle.name}
						</h2>
						<p>{puzzle.hook}</p>
						<p class="mt-1 font-semibold">{statusText(puzzle.slug)}</p>
					</a>
				{:else}
					<div class="aspect-square p-[10%]" aria-hidden="true">{@html puzzle.symbol}</div>
					<h2 class="mt-4 text-xl font-semibold tracking-tight">{puzzle.name}</h2>
					<p class="text-muted">{puzzle.hook}</p>
					<p class="mt-1 text-muted">Not built yet</p>
				{/if}
			</li>
		{/each}
	</ul>
</main>
