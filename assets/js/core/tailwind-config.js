// Конфігурація Tailwind Play CDN. Підключається одразу після cdn.tailwindcss.com.
// Захист: якщо CDN недоступний, сторінка працює без стилів, але без JS-помилок.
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
