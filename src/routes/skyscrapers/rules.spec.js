import { describe, expect, it } from 'vitest';
import { SIZE, clues, countVisible, findMistakes, solution } from './rules.js';

const emptyBoard = () => Array(SIZE * SIZE).fill(0);

/**
 * Every order of the given numbers.
 * @param {number[]} numbers
 * @returns {number[][]}
 */
function permutations(numbers) {
	if (numbers.length === 0) return [[]];
	return numbers.flatMap((first) =>
		permutations(numbers.filter((n) => n !== first)).map((rest) => [first, ...rest])
	);
}

const allLines = permutations([1, 2, 3, 4, 5, 6]);

/**
 * Whether a column, filled in from the top, can still match its top clue.
 * Nothing below the tallest building is visible, so from there on the count is final.
 * @param {number[]} heights
 * @param {number | null} clue
 */
function columnFits(heights, clue) {
	if (clue === null) return true;
	const visible = countVisible(heights);
	return heights.includes(SIZE) ? visible === clue : visible < clue;
}

/**
 * Finds all solutions by filling in one row at a time.
 * @param {number[][]} rows
 * @returns {number[][]}
 */
function solve(rows = []) {
	if (rows.length === SIZE) {
		return findMistakes(rows.flat()).length === 0 ? [rows.flat()] : [];
	}

	const left = clues.left[rows.length];
	const right = clues.right[rows.length];

	return allLines
		.filter((line) => rows.every((above) => above.every((height, i) => height !== line[i])))
		.filter((line) => left === null || countVisible(line) === left)
		.filter((line) => right === null || countVisible(line.toReversed()) === right)
		.map((line) => [...rows, line])
		.filter((next) => clues.top.every((clue, i) => columnFits(next.map((row) => row[i]), clue)))
		.flatMap((next) => solve(next));
}

describe('skyscrapers', () => {
	it('counts visible buildings', () => {
		expect(countVisible([3, 1, 2, 4, 6, 5])).toBe(3);
	});

	it('finds no mistakes on an empty or a solved board', () => {
		expect(findMistakes(emptyBoard())).toEqual([]);
		expect(findMistakes(solution)).toEqual([]);
	});

	it('finds a repeated height', () => {
		const board = emptyBoard();
		board[0] = 4;
		board[3] = 4;
		expect(findMistakes(board)).toEqual([{ message: '4 repeats in row 1', cells: [0, 3] }]);
	});

	it('finds a line that does not match its clues', () => {
		const board = emptyBoard();
		board.splice(6, 6, 6, 5, 4, 3, 2, 1);
		expect(findMistakes(board).map((mistake) => mistake.message)).toEqual([
			'row 2 shows 1 from the left, not 3',
			'row 2 shows 6 from the right, not 3'
		]);
	});

	it('has exactly one solution', () => {
		expect(solve()).toEqual([solution]);
	}, 30_000);
});
