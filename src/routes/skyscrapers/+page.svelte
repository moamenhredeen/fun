<script>
    import { resolve } from "$app/paths";
    import Check from "@lucide/svelte/icons/check";
    import Info from "@lucide/svelte/icons/info";
    import Eraser from "@lucide/svelte/icons/eraser";
    import Eye from "@lucide/svelte/icons/eye";
    import Pencil from "@lucide/svelte/icons/pencil";
    import ChevronLeft from "@lucide/svelte/icons/chevron-left";
    import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
    import X from "@lucide/svelte/icons/x";
    import { load, save } from "#lib/progress.js";
    import ThemeToggle from "#lib/ThemeToggle.svelte";
    import Help from "./Help.svelte";
    import { SIZE, clues, findMistakes, solution } from "./rules.js";

    const digits = [1, 2, 3, 4, 5, 6];

    /** @typedef {{ value: number, notes: number[] }} Cell  value is 0 when empty */

    /** @returns {Cell[]} */
    function emptyBoard() {
        return solution.map(() => ({ value: 0, notes: [] }));
    }

    /** @type {Cell[]} */
    let board = $state(load("skyscrapers")?.board ?? emptyBoard());
    let selected = $state(0);
    let takingNotes = $state(false);
    let showMistakes = $state(false);

    let mistakes = $derived(findMistakes(board.map((cell) => cell.value)));
    let empty = $derived(
        board.every((cell) => cell.value === 0 && cell.notes.length === 0),
    );
    let solved = $derived(
        board.every((cell) => cell.value > 0) && mistakes.length === 0,
    );

    let wrongCells = $derived(
        showMistakes ? mistakes.flatMap((mistake) => mistake.cells) : [],
    );
    let message = $derived.by(() => {
        if (solved) return "Solved. Every line of sight adds up.";
        if (!showMistakes) return "";
        if (mistakes.length === 0) return "No rule is broken so far.";
        if (mistakes.length === 1) return `${mistakes[0].message}.`;
        return `${mistakes[0].message}, and ${mistakes.length - 1} more.`;
    });

    /** Call after every change to the board. */
    function boardChanged() {
        showMistakes = false;
        save(
            "skyscrapers",
            solved ? "solved" : empty ? "unsolved" : "in-progress",
            board,
        );
    }

    /** @param {number} digit */
    function enter(digit) {
        const cell = board[selected];
        if (!takingNotes) {
            cell.value = digit;
        } else if (cell.value) {
            return; // notes only make sense in an empty cell
        } else if (cell.notes.includes(digit)) {
            cell.notes = cell.notes.filter((note) => note !== digit);
        } else {
            cell.notes.push(digit);
        }
        boardChanged();
    }

    /** Erases the digit first. The notes under it need a second press. */
    function erase() {
        const cell = board[selected];
        if (cell.value) cell.value = 0;
        else cell.notes = [];
        boardChanged();
    }

    function reveal() {
        board[selected].value = solution[selected];
        boardChanged();
    }

    function startOver() {
        board = emptyBoard();
        boardChanged();
    }

    /** @type {HTMLDialogElement} */
    let help;

    /** @type {HTMLButtonElement[]} */
    const cellButtons = $state([]);

    /** @param {number} index */
    function select(index) {
        selected = index;
        cellButtons[index].focus();
    }

    /** @param {KeyboardEvent} event */
    function onkeydown(event) {
        if (help.open || event.ctrlKey || event.metaKey || event.altKey) return;

        const row = Math.floor(selected / SIZE);
        const column = selected % SIZE;

        if (event.key === "ArrowUp" && row > 0) select(selected - SIZE);
        else if (event.key === "ArrowDown" && row < SIZE - 1)
            select(selected + SIZE);
        else if (event.key === "ArrowLeft" && column > 0) select(selected - 1);
        else if (event.key === "ArrowRight" && column < SIZE - 1)
            select(selected + 1);
        else if (digits.includes(Number(event.key))) enter(Number(event.key));
        else if (event.key === "Backspace" || event.key === "Delete") erase();
        else if (event.key === "n") takingNotes = !takingNotes;
        else return;

        event.preventDefault();
    }

    /** @param {number} index */
    function describe(index) {
        const { value, notes } = board[index];
        const place = `Row ${Math.floor(index / SIZE) + 1}, column ${(index % SIZE) + 1}`;
        if (value) return `${place}, ${value}`;
        if (notes.length) return `${place}, notes ${notes.join(" ")}`;
        return `${place}, empty`;
    }
</script>

<svelte:head>
    <title>Skyscrapers · fun</title>
</svelte:head>

<svelte:window {onkeydown} />

{#snippet clue(
    /** @type {number | null} */ number,
    /** @type {string} */ label,
)}
    <span class="clue">
        {#if number}
            <span class="sr-only">{label}</span>
            {number}
        {/if}
    </span>
{/snippet}

<main class="flex min-h-svh flex-col px-4">
    <header class="flex items-center justify-between">
        <div class="flex items-center">
            <a
                href={resolve("/")}
                class="icon"
                aria-label="All puzzles"
                title="All puzzles"
            >
                <ChevronLeft />
            </a>
            <h1 class="font-bold">Skyscrapers</h1>
        </div>
        <div class="-mr-2.5 flex">
            <button
                class="icon"
                aria-label="Help"
                title="Help"
                onclick={() => help.showModal()}
            >
                <Info />
            </button>
            <ThemeToggle />
        </div>
    </header>

    <p class="message" role="status">{message}</p>

    <div class="game">
        <div class="board" role="group" aria-label="Board">
            <span></span>
            {#each clues.top as number, i}
                {@render clue(number, `Column ${i + 1} from the top:`)}
            {/each}
            <span></span>

            {#each board as cell, i}
                {#if i % SIZE === 0}
                    {@render clue(
                        clues.left[i / SIZE],
                        `Row ${i / SIZE + 1} from the left:`,
                    )}
                {/if}

                <button
                    bind:this={cellButtons[i]}
                    class={[
                        "cell",
                        {
                            filled: cell.value,
                            selected: i === selected,
                            wrong: wrongCells.includes(i),
                        },
                    ]}
                    tabindex={i === selected ? 0 : -1}
                    aria-label={describe(i)}
                    onclick={() => select(i)}
                >
                    {#if cell.value}
                        {cell.value}
                    {:else}
                        <span class="notes">
                            {#each digits as digit}
                                <span>
                                    {cell.notes.includes(digit) ? digit : ""}
                                </span>
                            {/each}
                        </span>
                    {/if}
                </button>

                {#if i % SIZE === SIZE - 1}
                    {@render clue(
                        clues.right[(i + 1) / SIZE - 1],
                        `Row ${(i + 1) / SIZE} from the right:`,
                    )}
                {/if}
            {/each}

            <span></span>
            {#each clues.bottom as number, i}
                {@render clue(number, `Column ${i + 1} from the bottom:`)}
            {/each}
            <span></span>
        </div>

        <div class="digits">
            {#each digits as digit}
                <button onclick={() => enter(digit)}>{digit}</button>
            {/each}
        </div>

        <div class="actions">
            <button
                aria-pressed={takingNotes}
                onclick={() => (takingNotes = !takingNotes)}
            >
                <Pencil /> Notes
            </button>
            <button onclick={erase}><Eraser /> Erase</button>
            <button onclick={() => (showMistakes = true)}>
                <Check /> Check
            </button>
            <button onclick={reveal}><Eye /> Reveal</button>
            <button disabled={empty} onclick={startOver}>
                <RotateCcw /> Start over
            </button>
        </div>
    </div>
</main>

<dialog
    bind:this={help}
    class="h-full max-h-none w-full max-w-none bg-paper text-ink px-4"
    aria-label="How to play"
>
    <div class="-mr-2.5 flex justify-end">
        <button
            class="icon"
            aria-label="Close"
            title="Close"
            onclick={() => help.close()}
        >
            <X />
        </button>
    </div>
    <div class="mx-auto max-w-3xl pt-4 pb-16">
        <Help />
    </div>
</dialog>

<style>
    .icon {
        padding: 0.625rem;
    }
    .icon:hover {
        color: var(--color-accent);
    }

    /* Keeps its height when empty, so the board never moves. */
    .message {
        min-height: 1.5rem;
        font-weight: 700;
        text-align: center;
        text-wrap: balance;
    }
    .message::first-letter {
        text-transform: uppercase;
    }
    @media (width < 40rem) {
        .message {
            min-height: 3rem;
        }
    }

    /* The board uses most of the height left by the header and the controls. */
    .game {
        width: min(100%, 40rem, max(17rem, (100svh - 14rem) * 0.9));
        margin: auto;
        container-type: inline-size; /* cqw below is 1% of this width */
    }

    .board {
        display: grid;
        grid-template: 0.6fr repeat(6, 1fr) 0.6fr / 0.6fr repeat(6, 1fr) 0.6fr;
        gap: 0.6cqw;
        aspect-ratio: 1;
    }

    .clue {
        display: grid;
        place-items: center;
        font-size: max(1.125rem, 4cqw);
        font-weight: 700;
    }

    .cell {
        min-width: 0;
        min-height: 0;
        background: var(--color-shade);
        font-size: 7.5cqw;
        font-weight: 500;
        line-height: 1;
    }
    .cell.filled {
        background: var(--color-ink);
        color: var(--color-paper);
    }
    .cell.selected {
        background: var(--color-accent);
        color: var(--color-paper);
    }
    .cell.wrong {
        background: var(--color-error);
        color: var(--color-paper);
    }
    .cell.wrong.selected {
        box-shadow: inset 0 0 0 0.8cqw var(--color-accent);
    }

    .notes {
        display: grid;
        grid-template: repeat(2, 1fr) / repeat(3, 1fr);
        place-items: center;
        height: 100%;
        padding: 0.8cqw;
        font-size: max(0.75rem, 2.8cqw);
    }

    /* Round, so they don't look like cells of the board. */
    .digits {
        display: flex;
        justify-content: center;
        gap: 0.5rem;
        margin-block: 1rem;
    }
    .digits button {
        width: 3rem;
        aspect-ratio: 1;
        border-radius: 50%;
        background: var(--color-shade);
        font-size: 1.25rem;
        font-weight: 600;
    }
    .digits button:hover {
        background: var(--color-ink);
        color: var(--color-paper);
    }

    .actions {
        display: flex;
        justify-content: center;
        margin-bottom: 1rem;
    }
    .actions button {
        display: grid;
        justify-items: center;
        gap: 0.25rem;
        width: 4.125rem;
        padding-block: 0.25rem;
        font-size: 0.8125rem;
    }
    .actions button:hover:enabled {
        color: var(--color-accent);
    }
    .actions button[aria-pressed="true"] {
        color: var(--color-accent);
        font-weight: 700;
    }
    .actions button:disabled {
        opacity: 0.4;
    }

    /* With enough room, the actions move to a column on the right of the board. */
    @media (width >= 40rem) {
        .game {
            position: relative;
            max-width: calc(100% - 11rem);
        }
        .actions {
            position: absolute;
            top: 0;
            left: calc(100% + 1rem);
            flex-direction: column;
            gap: 0.75rem;
            height: 100cqw; /* the board is as tall as it is wide */
            margin: 0;
        }
    }
</style>
