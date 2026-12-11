import sitemap from '@astrojs/sitemap';
import svelte, { vitePreprocess } from '@astrojs/svelte';
import sugarcube from '@sugarcube-sh/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
	// The production origin (www redirects here), so the sitemap lists the
	// final URLs. Deploy previews list these URLs too.
	site: 'https://jewishcaringnetwork.org',
	server: {
		port: 3000,
	},
	build: {
		inlineStylesheets: 'never',
	},
	integrations: [
		svelte({
			preprocess: vitePreprocess(),
		}),
		sitemap(),
	],
	vite: {
		plugins: [
			sugarcube({
				unoOptions: {
					outputToCssLayers: {
						cssLayerName(layer) {
							if (layer === 'preflights') return 'global';
							if (layer === 'default') return 'utility';
							return layer;
						},
					},
				},
			}),
		],
	},
});
