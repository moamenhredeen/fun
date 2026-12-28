/** @typedef {'unsolved' | 'in-progress' | 'solved'} Status */

/**
 * Returns null when nothing is saved.
 * @param {string} slug
 */
export function load(slug) {
	try {
		return JSON.parse(localStorage.getItem(`fun/${slug}`) ?? 'null');
	} catch {
		return null;
	}
}

/**
 * @param {string} slug
 * @param {Status} status
 * @param {unknown} board
 */
export function save(slug, status, board) {
	try {
		localStorage.setItem(`fun/${slug}`, JSON.stringify({ status, board }));
	} catch {
		// Storage is full or blocked. The puzzle still works, it just isn't remembered.
	}
}
