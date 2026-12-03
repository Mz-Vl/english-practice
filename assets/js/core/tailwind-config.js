// Tailwind Play CDN config. Loaded right after cdn.tailwindcss.com.
// Guarded: if the CDN is unavailable the page renders unstyled, but without JS errors.
if (window.tailwind) tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'flow': 'flowDash 1.5s linear infinite',
            },
            keyframes: {
                flowDash: {
                    '0%': { strokeDashoffset: '24' },
                    '100%': { strokeDashoffset: '0' },
                }
            }
        }
    }
};
