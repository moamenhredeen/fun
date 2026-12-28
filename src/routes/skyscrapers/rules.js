export const SIZE = 6;

/** Numbers around the edge, null where it is blank. */
export const clues = {
	top: [3, 5, 2, null, null, null],
	bottom: [null, null, 3, 3, null, 4],
	left: [null, 3, 5, null, null, null],
	right: [null, 3, null, null, null, 3]
};

// prettier-ignore
export const solution = [
	3, 1, 2, 4, 6, 5,
	1, 2, 6, 5, 3, 4,
	2, 3, 4, 1, 5, 6,
	4, 5, 1, 6, 2, 3,
	6, 4, 5, 3, 1, 2,
	5, 6, 3, 2, 4, 1
];

/**
 * How many buildings you see when looking along a line from its start.
 * @param {number[]} heights
 */
export function countVisible(heights) {
	let tallest = 0;
	let count = 0;
	for (const height of heights) {
		if (height > tallest) {
			tallest = height;
			count++;
		}
	}
	return count;
}

/**
 * Lists every broken rule and the cells involved. It never looks at the solution.
 * @param {number[]} values 36 heights, row by row, 0 for an empty cell
 */
export function findMistakes(values) {
	/** @type {{ message: string, cells: number[] }[]} */
	const mistakes = [];

	for (let i = 0; i < SIZE; i++) {
		const row = [0, 1, 2, 3, 4, 5].map((column) => i * SIZE + column);
		const column = [0, 1, 2, 3, 4, 5].map((row) => row * SIZE + i);

		checkLine(`row ${i + 1}`, row, ['left', clues.left[i]], ['right', clues.right[i]]);
		checkLine(`column ${i + 1}`, column, ['top', clues.top[i]], ['bottom', clues.bottom[i]]);
	}

	/**
	 * @param {string} name
	 * @param {number[]} cells
	 * @param {[side: string, clue: number | null]} start
	 * @param {[side: string, clue: number | null]} end
	 */
	function checkLine(name, cells, start, end) {
		const heights = cells.map((cell) => values[cell]);

		for (let height = 1; height <= SIZE; height++) {
			const repeats = cells.filter((cell) => values[cell] === height);
			if (repeats.length > 1) {
				mistakes.push({ message: `${height} repeats in ${name}`, cells: repeats });
			}
		}

		if (heights.includes(0)) return;
		checkClue(name, cells, heights, start);
		checkClue(name, cells, heights.toReversed(), end);
	}

	/**
	 * @param {string} name
	 * @param {number[]} cells
	 * @param {number[]} heights
	 * @param {[side: string, clue: number | null]} edge
	 */
	function checkClue(name, cells, heights, [side, clue]) {
		const visible = countVisible(heights);
		if (clue !== null && clue !== visible) {
			mistakes.push({ message: `${name} shows ${visible} from the ${side}, not ${clue}`, cells });
		}
	}

	return mistakes;
}
