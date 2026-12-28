<script>
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { countVisible } from './rules.js';

	const example = [2, 4, 1, 3, 6, 5];

	// The street you can rearrange: pick two buildings to swap them.
	let street = $state([3, 5, 2, 6, 1, 4]);
	/** @type {number | null} */
	let picked = $state(null);

	/** @param {number} index */
	function pick(index) {
		if (picked === null) {
			picked = index;
		} else {
			[street[picked], street[index]] = [street[index], street[picked]];
			picked = null;
		}
	}

	/**
	 * A building is visible when everything in front of it is shorter.
	 * @param {number[]} heights
	 * @param {number} index
	 * @param {'left' | 'right'} side
	 */
	function isVisible(heights, index, side) {
		const inFront = side === 'left' ? heights.slice(0, index) : heights.slice(index + 1);
		return inFront.every((height) => height < heights[index]);
	}

	// What some edge numbers tell you. '1 2' means 1 or 2, '6?' means the 6 could be here.
	const clueExamples = [
		{
			clue: 1,
			cells: ['6', '', '', '', '', ''],
			text: 'You see one building, so the tallest comes first and hides the rest.'
		},
		{
			clue: 6,
			cells: ['1', '2', '3', '4', '5', '6'],
			text: 'You see all of them, so they climb one by one. The whole line is solved.'
		},
		{
			clue: 5,
			cells: ['1 2', '', '', '', '6?', '6?'],
			text: 'You must see five, so the line starts with 1 or 2, and the 6 is in one of the last two cells.'
		},
		{
			clue: 2,
			cells: ['5', '', '', '', '', ''],
			text: 'If the first building is a 5, this always works: you see the 5 and the 6, wherever the 6 is.'
		}
	];

	// A 3 × 3 puzzle, solved in four steps. solvedIn says in which step each cell is filled.
	const miniSolution = [3, 1, 2, 2, 3, 1, 1, 2, 3];
	const solvedIn = [2, 3, 3, 4, 4, 4, 1, 1, 1];
	const miniClues = [1, null, 3];
	const steps = [
		'The bottom row shows 3. All three buildings are visible, so they climb: 1, 2, 3.',
		'The top row shows 1. Only one is visible, so the tallest comes first: 3.',
		'The top row still needs 1 and 2. The middle column already has a 2, so the 1 goes there.',
		'Every column now misses one digit. Fill them in and you are done.'
	];
</script>

{#snippet line(/** @type {number[]} */ heights, /** @type {'left' | 'right'} */ side)}
	<div class="line" aria-hidden="true">
		<span class="edge">{side === 'left' ? `${countVisible(heights)} →` : ''}</span>
		{#each heights as height, i}
			<div class={['building', { hidden: !isVisible(heights, i, side) }]} style:--height={height}>
				{height}
			</div>
		{/each}
		<span class="edge">{side === 'right' ? `← ${countVisible(heights.toReversed())}` : ''}</span>
	</div>
{/snippet}

<h2 class="text-4xl font-bold tracking-tighter">How to play</h2>
<p class="mt-6">
	Put 1 to 6 in every row and every column, each digit once. Every digit is a building that many
	floors tall. The numbers on the edge tell you <strong>how many buildings you can see</strong> from
	there, because tall ones hide the shorter ones behind them.
</p>

<h3>What you can see</h3>
<div class="grid gap-x-10 gap-y-8 sm:grid-cols-2">
	<figure>
		{@render line(example, 'left')}
		<figcaption>
			From the left you see <strong>3</strong>: the 2, 4 and 6. The 1 and 3 are behind the 4, and the
			5 is behind the 6.
		</figcaption>
	</figure>
	<figure>
		{@render line(example, 'right')}
		<figcaption>
			The same row from the right shows only <strong>2</strong>: the 5 and the 6. Everything else is
			behind the 6.
		</figcaption>
	</figure>
</div>

<h3>Try it</h3>
<p>
	Pick two buildings to swap them, and watch the number on the left. Can you get it down to 1? And
	up to 6?
</p>
<div class="line mt-6">
	<span class="edge" role="status">{countVisible(street)} →</span>
	{#each street as height, i (height)}
		<button
			animate:flip={{ duration: prefersReducedMotion.current ? 0 : 250 }}
			class={['building', { hidden: !isVisible(street, i, 'left'), picked: picked === i }]}
			style:--height={height}
			aria-label="{height} floors, {isVisible(street, i, 'left') ? 'visible' : 'hidden'}"
			aria-pressed={picked === i}
			onclick={() => pick(i)}
		>
			{height}
		</button>
	{/each}
	<span class="edge"></span>
</div>

<h3>Reading the edge numbers</h3>
<ul class="grid gap-x-10 gap-y-8 sm:grid-cols-2">
	{#each clueExamples as { clue, cells, text }}
		<li>
			<div class="cells">
				<span class="font-bold">{clue}</span>
				{#each cells as cell}
					<span class={['cell', { filled: cell.length === 1, options: cell.length > 1 }]}>{cell}</span>
				{/each}
			</div>
			<p class="mt-3">{text}</p>
		</li>
	{/each}
</ul>

<h3>A small one, solved</h3>
<p>This 3 × 3 puzzle uses only 1 to 3. Two edge numbers are enough to solve it.</p>
<ol class="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
	{#each steps as text, i}
		<li>
			<div class="mini" aria-hidden="true">
				{#each miniSolution as digit, cell}
					{#if cell % 3 === 0}
						<span class="font-bold">{miniClues[cell / 3]}</span>
					{/if}
					<span
						class={['cell', { filled: solvedIn[cell] <= i + 1, fresh: solvedIn[cell] === i + 1 }]}
					>
						{solvedIn[cell] <= i + 1 ? digit : ''}
					</span>
				{/each}
			</div>
			<p class="mt-3"><strong>{i + 1}.</strong> {text}</p>
		</li>
	{/each}
</ol>

<h3>When you are stuck</h3>
<p>
	The real puzzle won’t fall this easily. Turn on Notes and write down the options for a cell. Then
	pick one and follow it: if it breaks a rule, cross it off and you have learned something.
</p>

<h3>Controls</h3>
<dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
	<dt>Arrow keys</dt>
	<dd>Move around the board</dd>
	<dt>1 to 6</dt>
	<dd>Fill the selected cell</dd>
	<dt>Backspace</dt>
	<dd>Erase the selected cell</dd>
	<dt>N</dt>
	<dd>Turn notes on or off</dd>
	<dt>Check</dt>
	<dd>Shows broken rules. It won’t tell you if a digit is wrong but breaks no rule yet.</dd>
	<dt>Reveal</dt>
	<dd>Fills the selected cell with the right digit</dd>
</dl>

<style>
	h3 {
		margin-block: 3.5rem 1rem;
		font-size: 1.5rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	figcaption {
		margin-top: 0.75rem;
	}
	dt {
		font-weight: 600;
	}

	.line {
		display: flex;
		align-items: end;
		gap: 3px;
	}
	.edge {
		width: 2.5rem;
		font-size: 1.125rem;
		font-weight: 700;
		white-space: nowrap;
	}
	.edge:last-child {
		text-align: right;
	}
	.building {
		display: flex;
		flex: 1;
		align-items: end;
		justify-content: center;
		height: calc(var(--height) * 1.75rem);
		background: var(--color-ink);
		color: var(--color-paper);
		font-weight: 600;
	}
	.building.hidden {
		background: var(--color-shade);
		color: var(--color-muted);
	}
	button.building:hover,
	.building.picked {
		background: var(--color-accent);
		color: var(--color-paper);
	}

	.cells,
	.mini {
		display: grid;
		grid-template-columns: 1.25rem repeat(6, 1fr);
		align-items: center;
		gap: 3px;
	}
	.mini {
		grid-template-columns: 1.25rem repeat(3, 1fr);
	}
	.cell {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		background: var(--color-shade);
		font-size: 1.25rem;
		font-weight: 500;
	}
	.cell.filled {
		background: var(--color-ink);
		color: var(--color-paper);
	}
	.cell.fresh {
		background: var(--color-accent);
	}
	.cell.options {
		font-size: 0.875rem;
	}
</style>
