<script>
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { MediaQuery } from 'svelte/reactivity';

	const systemDark = new MediaQuery('prefers-color-scheme: dark');

	// 'light', 'dark', or '' to follow the system. app.html applies the saved choice on load.
	let choice = $state(document.documentElement.dataset.theme);
	let dark = $derived(choice ? choice === 'dark' : systemDark.current);
	let label = $derived(dark ? 'Switch to light theme' : 'Switch to dark theme');

	function toggle() {
		// Back to what the system uses? Then follow the system again.
		if (dark === systemDark.current) choice = dark ? 'light' : 'dark';
		else choice = '';

		document.documentElement.dataset.theme = choice;
		try {
			localStorage.setItem('fun/theme', choice);
		} catch {
			// Storage is blocked. The theme still changes, it just isn't remembered.
		}
	}
</script>

<button class="p-2.5 hover:text-accent" aria-label={label} title={label} onclick={toggle}>
	{#if dark}<Sun />{:else}<Moon />{/if}
</button>
