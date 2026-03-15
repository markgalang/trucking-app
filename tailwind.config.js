var config = {
    darkMode: ['class'],
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                bg: 'rgb(var(--color-bg) / <alpha-value>)',
                surface: 'rgb(var(--color-surface) / <alpha-value>)',
                surfaceAlt: 'rgb(var(--color-surface-alt) / <alpha-value>)',
                border: 'rgb(var(--color-border) / <alpha-value>)',
                text: 'rgb(var(--color-text) / <alpha-value>)',
                muted: 'rgb(var(--color-muted) / <alpha-value>)',
                accent: 'rgb(var(--color-accent) / <alpha-value>)',
                accentSoft: 'rgb(var(--color-accent-soft) / <alpha-value>)',
                alert: 'rgb(var(--color-alert) / <alpha-value>)',
                success: 'rgb(var(--color-success) / <alpha-value>)',
                warning: 'rgb(var(--color-warning) / <alpha-value>)',
            },
            boxShadow: {
                panel: '0 20px 45px -24px rgba(15, 23, 42, 0.45)',
            },
            fontFamily: {
                sans: ['IBM Plex Sans', 'Segoe UI', 'sans-serif'],
                display: ['Sora', 'IBM Plex Sans', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
export default config;
