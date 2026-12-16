// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: "2024-11-01",
	devtools: { enabled: true },

	app: {
		head: {
			link: [
				{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
				{ rel: "alternate", type: "application/rss+xml", title: "quenginedev Blog", href: "/feed.xml" },
			],
		},
	},

	nitro: {
		preset: "cloudflare-pages",
	},

	content: {
		markdown: {
			toc: {
				depth: 3,
				searchDepth: 4,
			},
		},
		highlight: {
			theme: {
				default: 'material-theme-darker',
				dark: 'material-theme-darker',
				light: 'github-light',
			},
		},
	},

	modules: [
		"nitro-cloudflare-dev",
		"@nuxt/content",
		// "@pinia/nuxt",
		"@vueuse/nuxt",
		"pinia-plugin-persistedstate",
		"@formkit/auto-animate",
		"@nuxtjs/google-fonts",
		"@nuxtjs/color-mode",
		"@nuxt/icon",
		"vuetify-nuxt-module",
		"@nuxtjs/tailwindcss",
	],

	colorMode: {
		classSuffix: "",
		preference: "system",
		fallback: "light",
		storageKey: "quenginedev-color-mode",
	},

	googleFonts: {
		families: {
			"Big Shoulders Display": [500, 700, 800],
			"Big Shoulders Stencil Display": [800],
			"Hanken Grotesk": [400, 500, 600, 700],
		},
		display: "swap",
		preload: true,
	},

	icon: {
		size: '20',
	},

	vuetify: {
		vuetifyOptions: {
			theme: {
				defaultTheme: 'light',
				themes: {
					dark: {
						colors: {
							background: '#10121C',
							surface: '#181B28',
						},
					},
					light: {
						colors: {
							background: '#E4E6DF',
							surface: '#F2F3EE',
						},
					},
				},
			},
			defaults: {
				VBtn: {
					size: "small",
				}
			}
		}
	},
});
