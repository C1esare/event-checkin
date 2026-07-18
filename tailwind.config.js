/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {
    colors: { surface:{900:'#0a0a0f',800:'#111118',700:'#1a1a24'}, accent:{cyan:'#06b6d4',purple:'#8b5cf6',green:'#10b981',red:'#ef4444'} },
    fontFamily: { sans:['Inter','system-ui','sans-serif'], mono:['JetBrains Mono','monospace'] }
  }},
  plugins: [],
}
