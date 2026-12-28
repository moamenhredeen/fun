import knightsAndKnaves from './symbols/knights-and-knaves.svg?raw';
import nurikabe from './symbols/nurikabe.svg?raw';
import skyscrapers from './symbols/skyscrapers.svg?raw';
import slitherlink from './symbols/slitherlink.svg?raw';
import sokoban from './symbols/sokoban.svg?raw';
import starBattle from './symbols/star-battle.svg?raw';
import zebraGrid from './symbols/zebra-grid.svg?raw';

/** The puzzles on the home page. The slug is also the route: src/routes/<slug>. */
export const puzzles = /** @type {const} */ ([
	{
		slug: 'skyscrapers',
		name: 'Skyscrapers',
		hook: 'Heights you can only judge from the edge',
		symbol: skyscrapers,
		built: true
	},
	{
		slug: 'slitherlink',
		name: 'Slitherlink',
		hook: 'One loop, no loose ends',
		symbol: slitherlink,
		built: false
	},
	{
		slug: 'star-battle',
		name: 'Star Battle',
		hook: 'Two stars per row, column and region',
		symbol: starBattle,
		built: false
	},
	{
		slug: 'nurikabe',
		name: 'Nurikabe',
		hook: 'Islands in one connected sea',
		symbol: nurikabe,
		built: false
	},
	{
		slug: 'sokoban',
		name: 'Sokoban',
		hook: 'Every push is permanent',
		symbol: sokoban,
		built: false
	},
	{
		slug: 'knights-and-knaves',
		name: 'Knights & Knaves',
		hook: 'Who is lying, and about whom',
		symbol: knightsAndKnaves,
		built: false
	},
	{
		slug: 'zebra-grid',
		name: 'The Zebra Grid',
		hook: 'Fifteen facts, one owner',
		symbol: zebraGrid,
		built: false
	}
]);
