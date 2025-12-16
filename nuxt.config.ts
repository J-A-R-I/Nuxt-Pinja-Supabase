// https://nuxt.com
// /docs/api/configuration/nuxt-config




export default defineNuxtConfig({
    modules: [
        '@pinia/nuxt',
        '@nuxtjs/tailwindcss'

    ],
    runtimeConfig: {
        public: {
            supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL,
            supabaseAnonKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY
        }
    },
    css: ['~/assets/tailwind.css'],
})


// export default defineNuxtConfig({
//     modules: [
//         '@nuxtjs/tailwindcss',
//         '@pinia/nuxt'
//     ],
//
//     runtimeConfig: {
//         public: {
//             supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL,
//             supabaseAnonKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY
//         }
//     },
//     css: ['~/assets/tailwind.css'],
//     compatibilityDate: '2025-07-15',
//     devtools: { enabled: true }
// })
