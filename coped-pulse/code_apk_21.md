<!-- CoPED PULSE - Splash Screen -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>CoPED PULSE - Splash Screen</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'surface-container-highest': '#dae2fd',
            'surface-container-high': '#e2e7ff',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'error': '#ba1a1a',
            'inverse-surface': '#283044',
            'surface': '#faf8ff',
            'outline': '#747686',
            'outline-variant': '#c4c5d7',
            'tertiary-container': '#006948',
            'surface-container': '#eaedff',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'background': '#faf8ff',
            'tertiary': '#004f35'
          },
          fontFamily: {
            'headline-lg-mobile': ['Plus Jakarta Sans'],
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-sm': ['DM Sans'],
            'label-mono-sm': ['JetBrains Mono']
          },
          fontSize: {
            'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }],
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }],
            'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="cab7a7cbf51562e0===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
    }
    @keyframes pulse-bar {
      0%, 100% { transform: translateX(-40%); }
      50% { transform: translateX(120%); }
    }
    .animate-loading-bar {
      animation: pulse-bar 1.8s cubic-bezier(0.16, 1, 0.3, 1) infinite;
    }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
    }
    @keyframes pulse-bar {
      0%, 100% { transform: translateX(-40%); }
      50% { transform: translateX(120%); }
    }
    .animate-loading-bar {
      animation: pulse-bar 1.8s cubic-bezier(0.16, 1, 0.3, 1) infinite;
    }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col justify-between items-center px-6 py-12 antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Top Spacer -->
  <div class="h-8"></div>

  <!-- Centered Brand Identity -->

  <main class="flex flex-col items-center text-center gap-5 max-w-xs">
    <div class="w-16 h-16 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center shadow-[0_6px_20px_rgba(29,78,216,0.22)]">
      <span class="material-symbols-outlined text-[32px]" style="font-variation-settings: &#39;FILL&#39; 1;">school</span>
    </div>

```
<div class="flex flex-col items-center gap-1.5">
  <div class="flex items-center gap-1.5">
    <span class="font-headline-lg-mobile text-headline-lg-mobile text-primary font-bold tracking-tight">CoPED</span>
    <span class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold tracking-tight">PULSE</span>
    <span class="w-2 h-2 rounded-full bg-primary-container mb-3"></span>
  </div>
  <p class="font-body-sm text-body-sm text-on-surface-variant">
    Lifelong Learning &amp; Micro-Credentials
  </p>
</div>

<!-- Subtle Minimalist Progress Track -->
<div class="w-32 h-1 rounded-full bg-surface-container overflow-hidden mt-2">
  <div class="w-14 h-full rounded-full bg-primary-container animate-loading-bar"></div>
</div>
```

  </main>

  <!-- Institutional Footer -->

  <footer class="flex flex-col items-center gap-1 text-center pb-safe">
    <span class="font-body-sm text-body-sm font-medium text-on-surface">Universiti Utara Malaysia</span>
    <span class="font-label-mono-sm text-label-mono-sm text-outline">v2.1.0</span>
  </footer>

</body></html>

<!-- CoPED PULSE - Catalog (Standardised) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_tab" name="shell-type"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: 'class', theme: { extend: { colors: { 'primary-container': '#1d4ed8', 'primary': '#0037b0', 'surface-container-highest': '#dae2fd', 'surface-container-high': '#e2e7ff', 'secondary': '#515f74', 'surface-container-low': '#f2f3ff', 'error': '#ba1a1a', 'inverse-surface': '#283044', 'surface': '#faf8ff', 'outline': '#747686', 'outline-variant': '#c4c5d7', 'on-error-container': '#93000a', 'tertiary-container': '#006948', 'surface-container': '#eaedff', 'on-surface-variant': '#434655', 'on-secondary-fixed': '#0d1c2e', 'on-primary': '#ffffff', 'surface-container-lowest': '#ffffff', 'tertiary-fixed-dim': '#68dba9', 'error-container': '#ffdad6', 'on-tertiary-fixed-variant': '#005137', 'on-error': '#ffffff', 'secondary-fixed': '#d5e3fc', 'inverse-on-surface': '#eef0ff', 'on-secondary-container': '#57657a', 'on-secondary': '#ffffff', 'on-secondary-fixed-variant': '#3a485b', 'on-tertiary': '#ffffff', 'surface-dim': '#d2d9f4', 'on-primary-container': '#cad3ff', 'on-primary-fixed': '#001551', 'secondary-container': '#d5e3fc', 'surface-variant': '#dae2fd', 'on-primary-fixed-variant': '#0039b5', 'inverse-primary': '#b7c4ff', 'on-surface': '#131b2e', 'on-tertiary-fixed': '#002114', 'background': '#faf8ff', 'on-tertiary-container': '#76eab6', 'primary-fixed-dim': '#b7c4ff', 'on-background': '#131b2e', 'primary-fixed': '#dce1ff', 'surface-tint': '#2151da', 'tertiary-fixed': '#85f8c4', 'secondary-fixed-dim': '#b9c7df', 'surface-bright': '#faf8ff', 'tertiary': '#004f35' }, borderRadius: { 'DEFAULT': '0.25rem', 'lg': '0.5rem', 'xl': '0.75rem', 'full': '9999px' }, spacing: { 'margin-mobile': '1rem', 'gutter': '1.5rem', 'space-lg': '1.5rem', 'margin': '2rem', 'space-xs': '0.25rem', 'gutter-mobile': '1rem', 'space-md': '1rem', 'space-xl': '2.5rem', 'space-sm': '0.5rem' }, fontFamily: { 'headline-md': ['Plus Jakarta Sans'], 'label-mono': ['JetBrains Mono'], 'body-md-medium': ['DM Sans'], 'label-mono-sm': ['JetBrains Mono'], 'body-lg': ['DM Sans'], 'headline-lg-mobile': ['Plus Jakarta Sans'], 'body-sm': ['DM Sans'], 'display-lg-mobile': ['Plus Jakarta Sans'], 'headline-lg': ['Plus Jakarta Sans'], 'headline-sm': ['Plus Jakarta Sans'], 'display-lg': ['Plus Jakarta Sans'], 'body-md': ['DM Sans'] }, fontSize: { 'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }], 'label-mono': ['13px', { lineHeight: '18px', letterSpacing: '0.02em', fontWeight: '500' }], 'body-md-medium': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '500' }], 'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }], 'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0em', fontWeight: '400' }], 'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }], 'body-sm': ['13px', { lineHeight: '20px', letterSpacing: '0.005em', fontWeight: '400' }], 'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }], 'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.025em', fontWeight: '700' }], 'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '400' }] } } } };</script><style>@layer base { html, body { width: 100vw; margin: 0; padding: 0; } body { overscroll-behavior: none; } .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); } .pt-safe { padding-top: env(safe-area-inset-top, 0px); } main > :first-child { margin-top: 0 !important; } main > :last-child { margin-bottom: 0 !important; } } ::-webkit-scrollbar { display: none; }</style><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased selection:bg-primary/10 selection:text-primary" data-stitch-vh="min-h-[884px]===min-h-screen"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-gutter-mobile flex items-center justify-between"><div class="flex flex-col justify-center select-none"><div class="flex items-center gap-space-xs"><span class="font-headline-sm text-headline-sm text-primary tracking-tight font-bold">CoPED</span><span class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">PULSE</span><span class="w-1.5 h-1.5 rounded-full bg-primary-container ml-0.5"></span></div><span class="font-label-mono-sm text-label-mono-sm text-on-surface-variant truncate max-w-[210px]">Universiti Utara Malaysia · Lifelong Learning</span></div><div class="flex items-center gap-space-xs"><button aria-label="Notifications" class="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors"><span class="material-symbols-outlined text-[22px]">notifications</span></button><img alt="Ahmad Abbas" class="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-outline-variant/40" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ"></div></div></header><main class="flex-1 w-full bg-surface pt-20 pb-24 px-gutter-mobile flex flex-col"><div class="flex flex-col w-full pb-6 space-y-6">
<!-- Minimalist Page Title -->
<div class="flex flex-col gap-1">
<h1 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold tracking-tight">
      Terokai Kursus
    </h1>
<p class="font-body-sm text-body-sm text-on-surface-variant">
      Program kemahiran digital &amp; akademik UUM
    </p>
</div>
<!-- Clean Search Input -->
<div class="relative flex items-center w-full">
<span class="material-symbols-outlined absolute left-3.5 text-secondary text-[20px] pointer-events-none">search</span>
<input class="w-full h-11 pl-11 pr-4 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-md text-body-md shadow-[0_1px_4px_rgba(15,23,42,0.04)] outline-none focus:ring-2 focus:ring-primary-container/20 transition-all" placeholder="Cari kursus atau topik..." type="search">
</div>
<!-- Clean Category Filter Chips (Subject-Colored) -->
<div class="flex items-center gap-2 overflow-x-auto pb-1 -mx-gutter-mobile px-gutter-mobile scrollbar-none select-none">
<button class="filter-chip active shrink-0 px-4 h-9 rounded-full bg-primary-container text-on-primary font-body-sm font-medium transition-all" data-active-bg="bg-primary-container text-on-primary border-transparent" data-category="all" data-inactive-bg="bg-surface-container-lowest text-secondary border-outline-variant/40">
      Semua
    </button>
<button class="filter-chip shrink-0 px-4 h-9 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 font-body-sm font-medium hover:bg-blue-100/70 transition-all" data-active-bg="bg-blue-600 text-white border-blue-600" data-category="ai" data-inactive-bg="bg-blue-50 text-blue-700 border-blue-200/80">
      AI
    </button>
<button class="filter-chip shrink-0 px-4 h-9 rounded-full bg-teal-50 text-teal-700 border border-teal-200/80 font-body-sm font-medium hover:bg-teal-100/70 transition-all" data-active-bg="bg-teal-600 text-white border-teal-600" data-category="data" data-inactive-bg="bg-teal-50 text-teal-700 border-teal-200/80">
      Sains Data
    </button>
<button class="filter-chip shrink-0 px-4 h-9 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 font-body-sm font-medium hover:bg-amber-100/70 transition-all" data-active-bg="bg-amber-600 text-white border-amber-600" data-category="lead" data-inactive-bg="bg-amber-50 text-amber-800 border-amber-200/80">
      Kepimpinan
    </button>
<button class="filter-chip shrink-0 px-4 h-9 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-body-sm font-medium hover:bg-emerald-100/70 transition-all" data-active-bg="bg-emerald-600 text-white border-emerald-600" data-category="kssm" data-inactive-bg="bg-emerald-50 text-emerald-700 border-emerald-200/80">
      KSSM
    </button>
</div>
<!-- Minimal Spotlight Featured Course Card (AI - Cobalt) -->
<article class="course-card flex flex-col rounded-2xl bg-blue-50/55 border border-blue-200/80 p-4 shadow-[0_2px_10px_rgba(29,78,216,0.06)] gap-3.5 group" data-category="ai">
<div class="relative w-full h-40 rounded-xl overflow-hidden bg-blue-100">
<img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" data-alt="Modern university seminar room in Malaysia showing dynamic collaborative coding workshop" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBKkj-vh1FatEN7kaUnMT_D-ibMEZjGakoo3j6G1Wknf7BL9Y1qwTYWPIdv5VtU6sxStzQnVwbYjFcgUgnUbc1msQlWsPqvOSBHK30Ty5b2GZLibUPr3k8crmJtNTfHvSnFBtcX-9-GOvXX3tIUHqmWMtqY3uvBqmoMMbSxrpQCcqv1Y-RvpCL8k3FHXp8ZEscFAj-SZcr_BsA2RERfkpFLX-altIusdtqwjRJWgw">
<span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-semibold">
        AI · Pilihan Utama
      </span>
</div>
<div class="flex flex-col gap-1">
<h2 class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight line-clamp-2">
        Kecerdasan Buatan Generatif &amp; Python
      </h2>
<p class="font-body-sm text-body-sm text-on-surface-variant">
        Dr. Farhan Hakim · 6 Jam · <span class="text-blue-700 font-semibold">Percuma</span>
      </p>
</div>
<button class="w-full h-11 rounded-xl bg-blue-600 text-white font-body-md-medium text-body-sm flex items-center justify-center gap-1.5 hover:bg-blue-700 active:scale-[0.99] transition-all">
<span>Lihat Kursus</span>
<span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</article>
<!-- Popular Courses Section -->
<section class="flex flex-col gap-3">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">
      Kursus Popular
    </h3>
<div class="flex flex-col gap-3">
<!-- Course Card 1: AI (Cobalt Blue) -->
<article class="course-card flex items-center gap-3.5 rounded-2xl bg-blue-50/55 border border-blue-200/80 p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.03)] hover:shadow-md transition-all cursor-pointer" data-category="ai">
<div class="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-blue-100">
<img class="w-full h-full object-cover" data-alt="Clean Python code syntax on terminal monitor" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAsdqP7RVqspB4iGRSskE0ftrS7ZbJCs3BgMAPR9OpMLnApU9ZjHNv6J5ZvpZWJCVC-axDjMXuZO5sFHRszHL0b8xIGNaw1B1IYskJfcZXN_dVlTjQ0W3Ub-hGRCFkwRAqHHwr22ozNrqVNLzn315bgBKJDrdDHuzc-YrvFaMagqpWGxFz9yPeRFAAqe2aJP0puvVOcpYrCfm7BwPqbVcXXc0UvMJ34LRaHdEgF8A">
</div>
<div class="flex flex-col min-w-0 flex-1 gap-1">
<span class="self-start px-2 py-0.5 rounded-full bg-blue-100/90 text-blue-700 text-[10px] font-semibold">AI &amp; Python</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Automasi Data dengan Python
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">
            4 Modul · 12 Jam · <span class="text-blue-700 font-semibold">Percuma</span>
          </p>
</div>
<span class="material-symbols-outlined text-blue-500 text-[20px] shrink-0">chevron_right</span>
</article>
<!-- Course Card 2: Sains Data (Teal) -->
<article class="course-card flex items-center gap-3.5 rounded-2xl bg-teal-50/60 border border-teal-200/80 p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.03)] hover:shadow-md transition-all cursor-pointer" data-category="data">
<div class="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-teal-100">
<img class="w-full h-full object-cover" data-alt="Interactive business intelligence dashboard with Power BI" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDSUjFI5CG_grxl-ZAXG1fNbtlJKlAIDviCWarR3xItZt96HqlEPRtWWJbzwzg4HCa5CFiYXcJTnxCZah00ocbf5za5-TdLAigJa1PHmoV7wUD5JYdxT238RdUQPXXe_7cYW5G-vAXM14nG5dtGNjiW1YPtvEvncV3JgbrKmY9jPLZ1JtrFR2uqe3YAv3vsTwj4I9h6bQFoLw-ciUbcPr0TrOqQGmqN7mWTb97ytQ">
</div>
<div class="flex flex-col min-w-0 flex-1 gap-1">
<span class="self-start px-2 py-0.5 rounded-full bg-teal-100/90 text-teal-800 text-[10px] font-semibold">Sains Data</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Analitik Data &amp; Power BI
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">
            3 Modul · 8 Jam · <span class="text-teal-700 font-semibold">RM 120</span>
          </p>
</div>
<span class="material-symbols-outlined text-teal-600 text-[20px] shrink-0">chevron_right</span>
</article>
<!-- Course Card 3: KSSM (Emerald Green) -->
<article class="course-card flex items-center gap-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.03)] hover:shadow-md transition-all cursor-pointer" data-category="kssm">
<div class="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-emerald-100">
<img class="w-full h-full object-cover" data-alt="Secondary school mathematics textbook and tablet" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAjLxS_PuhOjTfCnsvZML81C7wxeijLhMKHSQtI47-n5J0-5WadivaN_4JIwSgaN5tsnuO20WCTqPo_K5tSLyDVn42NrnYv7QgRDuTyXKOJi-M5as1cdAVmgSC5z5uK1oWvY51MNMZc2qngeBoQ8l4J94mmG5vfEqyda8942zEWj603DleC_JRwpkT_OJXXjuXAl68IF8mc5elNPRDWi1OgM-r0GmV1lEFZzDAPfw">
</div>
<div class="flex flex-col min-w-0 flex-1 gap-1">
<span class="self-start px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-800 text-[10px] font-semibold">Matematik KSSM</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Matematik KSSM: Penguasaan Algebra
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">
            5 Modul · 15 Jam · <span class="text-emerald-700 font-semibold">Percuma</span>
          </p>
</div>
<span class="material-symbols-outlined text-emerald-600 text-[20px] shrink-0">chevron_right</span>
</article>
<!-- Course Card 4: Kepimpinan (Warm Amber) -->
<article class="course-card flex items-center gap-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80 p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.03)] hover:shadow-md transition-all cursor-pointer" data-category="lead">
<div class="w-16 h-16 rounded-xl shrink-0 bg-amber-100/90 text-amber-700 flex items-center justify-center">
<span class="material-symbols-outlined text-[28px]">groups</span>
</div>
<div class="flex flex-col min-w-0 flex-1 gap-1">
<span class="self-start px-2 py-0.5 rounded-full bg-amber-100/90 text-amber-800 text-[10px] font-semibold">Kepimpinan</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Pengurusan Projek Tangkas (CAPM)
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">
            4 Modul · 10 Jam · <span class="text-amber-800 font-semibold">RM 150</span>
          </p>
</div>
<span class="material-symbols-outlined text-amber-600 text-[20px] shrink-0">chevron_right</span>
</article>
</div>
</section>
</div>
<script>
  document.querySelectorAll('.filter-chip').forEach(button => {
    button.addEventListener('click', () => {
      const cat = button.getAttribute('data-category');
      document.querySelectorAll('.filter-chip').forEach(btn => {
        btn.className = 'filter-chip shrink-0 px-4 h-9 rounded-full font-body-sm font-medium border transition-all ' + btn.getAttribute('data-inactive-bg');
      });
      button.className = 'filter-chip active shrink-0 px-4 h-9 rounded-full font-body-sm font-medium border transition-all ' + button.getAttribute('data-active-bg');
      document.querySelectorAll('.course-card').forEach(card => {
        card.style.display = (cat === 'all' || card.getAttribute('data-category') === cat) ? 'flex' : 'none';
      });
    });
  });
</script></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]" data-active-classes="bg-surface-container-high text-primary font-body-md-medium"><div class="flex justify-around items-center h-16 px-space-xs"><a aria-current="page" class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl transition-all gap-0.5 bg-surface-container-high text-primary font-body-md-medium" data-path="catalog" href="#"><span class="material-symbols-outlined text-[22px]">explore</span><span class="font-label-mono-sm text-label-mono-sm">Catalog</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="pathways" href="#"><span class="material-symbols-outlined text-[22px]">school</span><span class="font-label-mono-sm text-label-mono-sm">Pathways</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="my-courses" href="#"><span class="material-symbols-outlined text-[22px]">menu_book</span><span class="font-label-mono-sm text-label-mono-sm">Courses</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="search" href="#"><span class="material-symbols-outlined text-[22px]">search</span><span class="font-label-mono-sm text-label-mono-sm">Search</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="profile" href="#"><span class="material-symbols-outlined text-[22px]">person</span><span class="font-label-mono-sm text-label-mono-sm">Profile</span></a></div></nav></body></html>

<!-- CoPED PULSE - Pathways (Standardised) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_tab" name="shell-type"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: 'class', theme: { extend: { colors: { 'primary-container': '#1d4ed8', 'primary': '#0037b0', 'surface-container-highest': '#dae2fd', 'surface-container-high': '#e2e7ff', 'secondary': '#515f74', 'surface-container-low': '#f2f3ff', 'error': '#ba1a1a', 'inverse-surface': '#283044', 'surface': '#faf8ff', 'outline': '#747686', 'outline-variant': '#c4c5d7', 'on-error-container': '#93000a', 'tertiary-container': '#006948', 'surface-container': '#eaedff', 'on-surface-variant': '#434655', 'on-secondary-fixed': '#0d1c2e', 'on-primary': '#ffffff', 'surface-container-lowest': '#ffffff', 'tertiary-fixed-dim': '#68dba9', 'error-container': '#ffdad6', 'on-tertiary-fixed-variant': '#005137', 'on-error': '#ffffff', 'secondary-fixed': '#d5e3fc', 'inverse-on-surface': '#eef0ff', 'on-secondary-container': '#57657a', 'on-secondary': '#ffffff', 'on-secondary-fixed-variant': '#3a485b', 'on-tertiary': '#ffffff', 'surface-dim': '#d2d9f4', 'on-primary-container': '#cad3ff', 'on-primary-fixed': '#001551', 'secondary-container': '#d5e3fc', 'surface-variant': '#dae2fd', 'on-primary-fixed-variant': '#0039b5', 'inverse-primary': '#b7c4ff', 'on-surface': '#131b2e', 'on-tertiary-fixed': '#002114', 'background': '#faf8ff', 'on-tertiary-container': '#76eab6', 'primary-fixed-dim': '#b7c4ff', 'on-background': '#131b2e', 'primary-fixed': '#dce1ff', 'surface-tint': '#2151da', 'tertiary-fixed': '#85f8c4', 'secondary-fixed-dim': '#b9c7df', 'surface-bright': '#faf8ff', 'tertiary': '#004f35' }, borderRadius: { 'DEFAULT': '0.25rem', 'lg': '0.5rem', 'xl': '0.75rem', 'full': '9999px' }, spacing: { 'margin-mobile': '1rem', 'gutter': '1.5rem', 'space-lg': '1.5rem', 'margin': '2rem', 'space-xs': '0.25rem', 'gutter-mobile': '1rem', 'space-md': '1rem', 'space-xl': '2.5rem', 'space-sm': '0.5rem' }, fontFamily: { 'headline-md': ['Plus Jakarta Sans'], 'label-mono': ['JetBrains Mono'], 'body-md-medium': ['DM Sans'], 'label-mono-sm': ['JetBrains Mono'], 'body-lg': ['DM Sans'], 'headline-lg-mobile': ['Plus Jakarta Sans'], 'body-sm': ['DM Sans'], 'display-lg-mobile': ['Plus Jakarta Sans'], 'headline-lg': ['Plus Jakarta Sans'], 'headline-sm': ['Plus Jakarta Sans'], 'display-lg': ['Plus Jakarta Sans'], 'body-md': ['DM Sans'] }, fontSize: { 'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }], 'label-mono': ['13px', { lineHeight: '18px', letterSpacing: '0.02em', fontWeight: '500' }], 'body-md-medium': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '500' }], 'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }], 'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0em', fontWeight: '400' }], 'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }], 'body-sm': ['13px', { lineHeight: '20px', letterSpacing: '0.005em', fontWeight: '400' }], 'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }], 'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.025em', fontWeight: '700' }], 'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '400' }] } } } };</script><style>@layer base { html, body { width: 100vw; margin: 0; padding: 0; } body { overscroll-behavior: none; } .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); } .pt-safe { padding-top: env(safe-area-inset-top, 0px); } main > :first-child { margin-top: 0 !important; } main > :last-child { margin-bottom: 0 !important; } } ::-webkit-scrollbar { display: none; }</style><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased selection:bg-primary/10 selection:text-primary" data-stitch-vh="min-h-[884px]===min-h-screen"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-gutter-mobile flex items-center justify-between"><div class="flex flex-col justify-center select-none"><div class="flex items-center gap-space-xs"><span class="font-headline-sm text-headline-sm text-primary tracking-tight font-bold">CoPED</span><span class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">PULSE</span><span class="w-1.5 h-1.5 rounded-full bg-primary-container ml-0.5"></span></div><span class="font-label-mono-sm text-label-mono-sm text-on-surface-variant truncate max-w-[210px]">Universiti Utara Malaysia · Lifelong Learning</span></div><div class="flex items-center gap-space-xs"><button aria-label="Notifications" class="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors"><span class="material-symbols-outlined text-[22px]">notifications</span></button><img alt="Ahmad Abbas" class="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-outline-variant/40" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ"></div></div></header><main class="flex-1 w-full bg-surface pt-20 pb-24 px-gutter-mobile flex flex-col"><div class="flex flex-col w-full pb-8 space-y-6">
<!-- Minimalist Header -->
<div class="flex flex-col gap-1">
<h1 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface tracking-tight font-bold">
      Laluan Kerjaya
    </h1>
<p class="font-body-sm text-body-sm text-on-surface-variant">
      Pilih bidang untuk panduan kursus tersusun.
    </p>
</div>
<!-- Clean Filter Pills -->
<div class="w-full overflow-x-auto pb-1 -mx-gutter-mobile px-gutter-mobile select-none">
<div class="flex items-center gap-2 whitespace-nowrap" id="domain-filters" role="tablist">
<button aria-selected="true" class="filter-pill h-9 px-4 rounded-full bg-primary-container text-on-primary font-body-sm font-medium transition-colors" data-filter="all" role="tab">
        Semua
      </button>
<button aria-selected="false" class="filter-pill h-9 px-4 rounded-full bg-surface-container-lowest text-secondary hover:text-on-surface font-body-sm font-medium transition-colors" data-filter="ai" role="tab">
        Teknologi &amp; AI
      </button>
<button aria-selected="false" class="filter-pill h-9 px-4 rounded-full bg-surface-container-lowest text-secondary hover:text-on-surface font-body-sm font-medium transition-colors" data-filter="biz" role="tab">
        Perniagaan
      </button>
<button aria-selected="false" class="filter-pill h-9 px-4 rounded-full bg-surface-container-lowest text-secondary hover:text-on-surface font-body-sm font-medium transition-colors" data-filter="kssm" role="tab">
        KSSM
      </button>
</div>
</div>
<!-- Minimal Spotlight Card -->
<section class="w-full">
<div class="bg-surface-container-low rounded-2xl p-5 flex flex-col gap-3.5">
<span class="self-start px-2.5 py-0.5 rounded-full bg-surface-container-lowest text-primary text-[11px] font-semibold">
        Cadangan Utama
      </span>
<div class="flex flex-col gap-1">
<h2 class="font-headline-md text-headline-md text-on-surface font-bold tracking-tight">
          Jurutera Prompt &amp; AI Organisasi
        </h2>
<p class="font-body-sm text-body-sm text-on-surface-variant">
          3 Kursus · 24 Jam · Sijil UUM
        </p>
</div>
<button class="w-full h-11 rounded-xl bg-primary-container text-on-primary font-body-md-medium text-body-sm flex items-center justify-center gap-1.5 hover:bg-primary active:scale-[0.99] transition-all" type="button">
<span>Mulakan Laluan</span>
<span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</div>
</section>
<!-- Clean Pathway Cards -->
<section class="flex flex-col gap-3 w-full">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">
      Pilih Minat Anda
    </h3>
<div class="flex flex-col gap-3" id="pathways-list">
<!-- Card 1: Teknologi (Cobalt) -->
<article class="pathway-card w-full bg-blue-50/55 border border-blue-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 hover:shadow-md transition-all cursor-pointer select-none" data-category="ai">
<div class="flex flex-col gap-1 min-w-0">
<span class="self-start px-2 py-0.5 rounded-full bg-blue-100/90 text-blue-700 text-[10px] font-semibold">Teknologi</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Penganalisis Data &amp; Automasi
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant">
            2 Kursus · 14 Jam
          </p>
</div>
<span class="material-symbols-outlined text-blue-500 text-[20px] shrink-0">chevron_right</span>
</article>
<!-- Card 2: Keselamatan / Sains Data (Teal) -->
<article class="pathway-card w-full bg-teal-50/60 border border-teal-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 hover:shadow-md transition-all cursor-pointer select-none" data-category="ai">
<div class="flex flex-col gap-1 min-w-0">
<span class="self-start px-2 py-0.5 rounded-full bg-teal-100/90 text-teal-800 text-[10px] font-semibold">Keselamatan</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Keselamatan Siber Maritim
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant">
            4 Kursus · 30 Jam
          </p>
</div>
<span class="material-symbols-outlined text-teal-600 text-[20px] shrink-0">chevron_right</span>
</article>
<!-- Card 3: Pengurusan (Amber) -->
<article class="pathway-card w-full bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 hover:shadow-md transition-all cursor-pointer select-none" data-category="biz">
<div class="flex flex-col gap-1 min-w-0">
<span class="self-start px-2 py-0.5 rounded-full bg-amber-100/90 text-amber-800 text-[10px] font-semibold">Pengurusan</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Penyelaras Projek Tangkas (CAPM)
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant">
            3 Kursus · 20 Jam
          </p>
</div>
<span class="material-symbols-outlined text-amber-600 text-[20px] shrink-0">chevron_right</span>
</article>
<!-- Card 4: Akademik KSSM (Emerald) -->
<article class="pathway-card w-full bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 hover:shadow-md transition-all cursor-pointer select-none" data-category="kssm">
<div class="flex flex-col gap-1 min-w-0">
<span class="self-start px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-800 text-[10px] font-semibold">Matematik KSSM</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Kecemerlangan Matematik SPM
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant">
            3 Kursus · 18 Jam
          </p>
</div>
<span class="material-symbols-outlined text-emerald-600 text-[20px] shrink-0">chevron_right</span>
</article>
</div>
</section>
<script>
    (function() {
      const filterButtons = document.querySelectorAll('.filter-pill');
      const cards = document.querySelectorAll('.pathway-card');

```
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterButtons.forEach(b => {
        b.setAttribute('aria-selected', 'false');
        b.className = 'filter-pill h-9 px-4 rounded-full bg-surface-container-lowest text-secondary hover:text-on-surface font-body-sm font-medium transition-colors';
      });

      btn.setAttribute('aria-selected', 'true');
      btn.className = 'filter-pill h-9 px-4 rounded-full bg-primary-container text-on-primary font-body-sm font-medium transition-colors';

      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        card.style.display = (filter === 'all' || category === filter) ? 'flex' : 'none';
      });
    });
  });
})();
```

  </script>
</div></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]" data-active-classes="bg-surface-container-high text-primary font-body-md-medium"><div class="flex justify-around items-center h-16 px-space-xs"><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="catalog" href="#"><span class="material-symbols-outlined text-[22px]">explore</span><span class="font-label-mono-sm text-label-mono-sm">Catalog</span></a><a aria-current="page" class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl transition-all gap-0.5 bg-surface-container-high text-primary font-body-md-medium" data-path="pathways" href="#"><span class="material-symbols-outlined text-[22px]">school</span><span class="font-label-mono-sm text-label-mono-sm">Pathways</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="my-courses" href="#"><span class="material-symbols-outlined text-[22px]">menu_book</span><span class="font-label-mono-sm text-label-mono-sm">Courses</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="search" href="#"><span class="material-symbols-outlined text-[22px]">search</span><span class="font-label-mono-sm text-label-mono-sm">Search</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="profile" href="#"><span class="material-symbols-outlined text-[22px]">person</span><span class="font-label-mono-sm text-label-mono-sm">Profile</span></a></div></nav></body></html>

<!-- CoPED PULSE - Sign In & Create Account -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>CoPED PULSE - Sign In &amp; Create Account</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'outline-variant': '#c4c5d7',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'tertiary': '#004f35'
          },
          fontFamily: {
            'headline-lg-mobile': ['Plus Jakarta Sans'],
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-md-medium': ['DM Sans'],
            'body-sm': ['DM Sans'],
            'label-mono-sm': ['JetBrains Mono']
          },
          fontSize: {
            'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }],
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-md-medium': ['15px', { lineHeight: '24px', fontWeight: '500' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }],
            'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="3555beb795e1aad3===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
    }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
    }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col justify-between px-5 py-10 antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <main class="flex-1 flex flex-col justify-center w-full max-w-md mx-auto gap-6">
    <!-- Brand Header -->
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-1.5">
        <span class="font-headline-lg-mobile text-headline-lg-mobile text-primary font-bold tracking-tight">CoPED</span>
        <span class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold tracking-tight">PULSE</span>
        <span class="w-1.5 h-1.5 rounded-full bg-primary-container mb-3"></span>
      </div>
      <h1 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold tracking-tight">
        Selamat datang
      </h1>
      <p class="font-body-sm text-body-sm text-on-surface-variant">
        Teruskan pembelajaran kemahiran digital &amp; akademik anda bersama UUM.
      </p>
    </div>

```
<!-- Segmented Switcher -->
<div class="grid grid-cols-2 p-1 rounded-xl bg-surface-container-low" role="tablist">
  <button id="tabSignIn" role="tab" aria-selected="true" class="py-2.5 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm transition-all" onclick="switchAuthTab(&#39;signin&#39;)">
    Log Masuk
  </button>
  <button id="tabSignUp" role="tab" aria-selected="false" class="py-2.5 rounded-lg text-secondary font-body-sm font-medium hover:text-on-surface transition-all" onclick="switchAuthTab(&#39;signup&#39;)">
    Daftar Akaun
  </button>
</div>

<!-- Auth Form Card -->
<form class="bg-surface-container-lowest rounded-2xl p-5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-4" onsubmit="event.preventDefault();">
  <!-- Full Name (Create Account only) -->
  <div id="fieldName" class="hidden flex-col gap-1.5">
    <label for="inputName" class="font-body-sm text-body-sm font-medium text-on-surface">Nama Penuh</label>
    <input id="inputName" type="text" placeholder="Ahmad Abbas" class="w-full h-11 px-3.5 rounded-xl bg-surface-container-low/60 border border-outline-variant/50 text-on-surface placeholder:text-outline font-body-md text-body-md outline-none focus:border-primary-container focus:bg-surface-container-lowest transition-all">
  </div>

  <!-- Email -->
  <div class="flex flex-col gap-1.5">
    <label for="inputEmail" class="font-body-sm text-body-sm font-medium text-on-surface">E-mel</label>
    <input id="inputEmail" type="email" value="ahmad.t1@moe-dl.edu.my" placeholder="nama@uum.edu.my" class="w-full h-11 px-3.5 rounded-xl bg-surface-container-low/60 border border-outline-variant/50 text-on-surface placeholder:text-outline font-body-md text-body-md outline-none focus:border-primary-container focus:bg-surface-container-lowest transition-all">
  </div>

  <!-- Password -->
  <div class="flex flex-col gap-1.5">
    <div class="flex items-center justify-between">
      <label for="inputPassword" class="font-body-sm text-body-sm font-medium text-on-surface">Kata Laluan</label>
      <a id="forgotLink" href="#" class="font-body-sm text-body-sm text-primary font-medium hover:underline">Lupa kata laluan?</a>
    </div>
    <div class="relative flex items-center">
      <input id="inputPassword" type="password" value="••••••••" placeholder="Masukkan kata laluan" class="w-full h-11 pl-3.5 pr-11 rounded-xl bg-surface-container-low/60 border border-outline-variant/50 text-on-surface placeholder:text-outline font-body-md text-body-md outline-none focus:border-primary-container focus:bg-surface-container-lowest transition-all">
      <button type="button" aria-label="Tunjuk kata laluan" class="absolute right-2.5 w-8 h-8 flex items-center justify-center text-secondary hover:text-on-surface" onclick="togglePassword()">
        <span id="eyeIcon" class="material-symbols-outlined text-[20px]">visibility_off</span>
      </button>
    </div>
  </div>

  <!-- Primary Submit -->
  <button id="submitBtn" type="submit" class="w-full h-12 mt-1 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-md-medium text-body-md-medium font-semibold flex items-center justify-center gap-2">
    <span id="submitLabel">Log Masuk</span>
    <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
  </button>
</form>

<!-- Demo Quick Access -->
<div class="flex flex-col items-center gap-2 pt-1">
  <button type="button" class="w-full h-11 rounded-xl bg-surface-container-lowest border border-outline-variant/60 text-on-surface font-body-sm font-medium flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors">
    <span class="material-symbols-outlined text-[18px] text-primary">bolt</span>
    <span>Akses Pantas Demo (Ahmad Abbas)</span>
  </button>
  <p class="font-body-sm text-body-sm text-on-surface-variant text-center">
    Akaun pelajar KSSM &amp; profesional UUM disokong.
  </p>
</div>
```

  </main>

  <footer class="text-center pt-6 pb-safe">
    <span class="font-label-mono-sm text-label-mono-sm text-outline">Universiti Utara Malaysia · CoPED PULSE</span>
  </footer>

  <script>
    function switchAuthTab(mode) {
      const signInTab = document.getElementById('tabSignIn');
      const signUpTab = document.getElementById('tabSignUp');
      const fieldName = document.getElementById('fieldName');
      const forgotLink = document.getElementById('forgotLink');
      const submitLabel = document.getElementById('submitLabel');
      if (mode === 'signup') {
        signUpTab.className = 'py-2.5 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm transition-all';
        signInTab.className = 'py-2.5 rounded-lg text-secondary font-body-sm font-medium hover:text-on-surface transition-all';
        fieldName.classList.remove('hidden');
        fieldName.classList.add('flex');
        forgotLink.classList.add('hidden');
        submitLabel.textContent = 'Daftar Akaun';
      } else {
        signInTab.className = 'py-2.5 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm transition-all';
        signUpTab.className = 'py-2.5 rounded-lg text-secondary font-body-sm font-medium hover:text-on-surface transition-all';
        fieldName.classList.add('hidden');
        fieldName.classList.remove('flex');
        forgotLink.classList.remove('hidden');
        submitLabel.textContent = 'Log Masuk';
      }
    }

    function togglePassword() {
      const input = document.getElementById('inputPassword');
      const icon = document.getElementById('eyeIcon');
      if (input.type === 'password') {
        input.type = 'text';
        icon.textContent = 'visibility';
      } else {
        input.type = 'password';
        icon.textContent = 'visibility_off';
      }
    }
  </script>

</body></html>

<!-- CoPED PULSE - Course Focus Onboarding -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>CoPED PULSE - Course Focus Onboarding</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'outline-variant': '#c4c5d7',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'tertiary': '#004f35'
          },
          fontFamily: {
            'headline-lg-mobile': ['Plus Jakarta Sans'],
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-md-medium': ['DM Sans'],
            'body-sm': ['DM Sans']
          },
          fontSize: {
            'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }],
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-md-medium': ['15px', { lineHeight: '24px', fontWeight: '500' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="383c1537fbfc287f===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <main class="flex-1 w-full max-w-md mx-auto px-4 pt-8 pb-32 flex flex-col gap-6">
    <!-- Top Progress & Skip -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-1.5">
        <span class="w-6 h-1.5 rounded-full bg-primary-container"></span>
        <span class="w-6 h-1.5 rounded-full bg-primary-container"></span>
        <span class="w-2 h-1.5 rounded-full bg-surface-container"></span>
      </div>
      <button type="button" class="font-body-sm text-body-sm text-secondary font-medium hover:text-on-surface">
        Langkau
      </button>
    </div>

```
<!-- Header -->
<div class="flex flex-col gap-1.5">
  <h1 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold tracking-tight">
    Pilih fokus pembelajaran
  </h1>
  <p class="font-body-sm text-body-sm text-on-surface-variant">
    Kami akan susun kursus yang paling sesuai untuk matlamat anda. Anda boleh ubah bila-bila masa.
  </p>
</div>

<!-- Section 1: Sekolah (KSSM & KSSR) -->
<section class="flex flex-col gap-3">
  <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Sekolah · KSSM &amp; KSSR</h2>
  <div class="flex flex-col gap-2.5">
    <button type="button" onclick="toggleFocus(this)" data-selected="true" class="focus-row w-full bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] ring-2 ring-primary-container flex items-center justify-between gap-3 text-left transition-all">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]">calculate</span>
        </div>
        <div class="flex flex-col min-w-0">
          <span class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">Matematik KSSM (Tingkatan 1–5)</span>
          <span class="font-body-sm text-body-sm text-on-surface-variant truncate">Algebra, geometri &amp; latihan topikal</span>
        </div>
      </div>
      <span class="check-icon material-symbols-outlined text-[22px] text-primary-container shrink-0" style="font-variation-settings: &#39;FILL&#39; 1;">check_circle</span>
    </button>

    <button type="button" onclick="toggleFocus(this)" data-selected="false" class="focus-row w-full bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3 text-left transition-all">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-surface-container-low text-secondary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]">functions</span>
        </div>
        <div class="flex flex-col min-w-0">
          <span class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">Matematik KSSR (Tahun 4–6)</span>
          <span class="font-body-sm text-body-sm text-on-surface-variant truncate">Asas nombor, pecahan &amp; penyelesaian masalah</span>
        </div>
      </div>
      <span class="check-icon material-symbols-outlined text-[22px] text-outline-variant shrink-0">radio_button_unchecked</span>
    </button>
  </div>
</section>

<!-- Section 2: Kerjaya & Universiti -->
<section class="flex flex-col gap-3">
  <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Kerjaya &amp; Universiti (UUM CoPED)</h2>
  <div class="flex flex-col gap-2.5">
    <button type="button" onclick="toggleFocus(this)" data-selected="true" class="focus-row w-full bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] ring-2 ring-primary-container flex items-center justify-between gap-3 text-left transition-all">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]">auto_awesome</span>
        </div>
        <div class="flex flex-col min-w-0">
          <span class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">Generative AI &amp; Python</span>
          <span class="font-body-sm text-body-sm text-on-surface-variant truncate">Automasi pintar, prompt &amp; analisis data</span>
        </div>
      </div>
      <span class="check-icon material-symbols-outlined text-[22px] text-primary-container shrink-0" style="font-variation-settings: &#39;FILL&#39; 1;">check_circle</span>
    </button>

    <button type="button" onclick="toggleFocus(this)" data-selected="false" class="focus-row w-full bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3 text-left transition-all">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-surface-container-low text-secondary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]">shield</span>
        </div>
        <div class="flex flex-col min-w-0">
          <span class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">Keselamatan Siber Maritim</span>
          <span class="font-body-sm text-body-sm text-on-surface-variant truncate">Tadbir urus data &amp; perlindungan sistem</span>
        </div>
      </div>
      <span class="check-icon material-symbols-outlined text-[22px] text-outline-variant shrink-0">radio_button_unchecked</span>
    </button>

    <button type="button" onclick="toggleFocus(this)" data-selected="false" class="focus-row w-full bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3 text-left transition-all">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-surface-container-low text-secondary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]">assignment_turned_in</span>
        </div>
        <div class="flex flex-col min-w-0">
          <span class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">Pengurusan Projek (CAPM®)</span>
          <span class="font-body-sm text-body-sm text-on-surface-variant truncate">Perancangan projek &amp; pensijilan industri</span>
        </div>
      </div>
      <span class="check-icon material-symbols-outlined text-[22px] text-outline-variant shrink-0">radio_button_unchecked</span>
    </button>
  </div>
</section>
```

  </main>

  <!-- Sticky Bottom CTA -->

  <div class="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md px-4 py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
    <div class="max-w-md mx-auto flex flex-col gap-2">
      <button id="continueBtn" type="button" class="w-full h-12 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-md-medium text-body-md-medium font-semibold flex items-center justify-center gap-2">
        <span id="continueLabel">Teruskan (2 dipilih)</span>
        <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
      </button>
    </div>
  </div>

  <script>
    function toggleFocus(btn) {
      const isSelected = btn.getAttribute('data-selected') === 'true';
      const icon = btn.querySelector('.check-icon');
      if (isSelected) {
        btn.setAttribute('data-selected', 'false');
        btn.classList.remove('ring-2', 'ring-primary-container');
        icon.textContent = 'radio_button_unchecked';
        icon.classList.remove('text-primary-container');
        icon.classList.add('text-outline-variant');
        icon.style.fontVariationSettings = "'FILL' 0";
      } else {
        btn.setAttribute('data-selected', 'true');
        btn.classList.add('ring-2', 'ring-primary-container');
        icon.textContent = 'check_circle';
        icon.classList.add('text-primary-container');
        icon.classList.remove('text-outline-variant');
        icon.style.fontVariationSettings = "'FILL' 1";
      }
      const count = document.querySelectorAll('.focus-row[data-selected="true"]').length;
      document.getElementById('continueLabel').textContent = count > 0 ? `Teruskan (${count} dipilih)` : 'Teruskan';
    }
  </script>

</body></html>

<!-- CoPED PULSE - Profile (Standardised) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_tab" name="shell-type"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: 'class', theme: { extend: { colors: { 'primary-container': '#1d4ed8', 'primary': '#0037b0', 'surface-container-highest': '#dae2fd', 'surface-container-high': '#e2e7ff', 'secondary': '#515f74', 'surface-container-low': '#f2f3ff', 'error': '#ba1a1a', 'inverse-surface': '#283044', 'surface': '#faf8ff', 'outline': '#747686', 'outline-variant': '#c4c5d7', 'on-error-container': '#93000a', 'tertiary-container': '#006948', 'surface-container': '#eaedff', 'on-surface-variant': '#434655', 'on-secondary-fixed': '#0d1c2e', 'on-primary': '#ffffff', 'surface-container-lowest': '#ffffff', 'tertiary-fixed-dim': '#68dba9', 'error-container': '#ffdad6', 'on-tertiary-fixed-variant': '#005137', 'on-error': '#ffffff', 'secondary-fixed': '#d5e3fc', 'inverse-on-surface': '#eef0ff', 'on-secondary-container': '#57657a', 'on-secondary': '#ffffff', 'on-secondary-fixed-variant': '#3a485b', 'on-tertiary': '#ffffff', 'surface-dim': '#d2d9f4', 'on-primary-container': '#cad3ff', 'on-primary-fixed': '#001551', 'secondary-container': '#d5e3fc', 'surface-variant': '#dae2fd', 'on-primary-fixed-variant': '#0039b5', 'inverse-primary': '#b7c4ff', 'on-surface': '#131b2e', 'on-tertiary-fixed': '#002114', 'background': '#faf8ff', 'on-tertiary-container': '#76eab6', 'primary-fixed-dim': '#b7c4ff', 'on-background': '#131b2e', 'primary-fixed': '#dce1ff', 'surface-tint': '#2151da', 'tertiary-fixed': '#85f8c4', 'secondary-fixed-dim': '#b9c7df', 'surface-bright': '#faf8ff', 'tertiary': '#004f35' }, borderRadius: { 'DEFAULT': '0.25rem', 'lg': '0.5rem', 'xl': '0.75rem', 'full': '9999px' }, spacing: { 'margin-mobile': '1rem', 'gutter': '1.5rem', 'space-lg': '1.5rem', 'margin': '2rem', 'space-xs': '0.25rem', 'gutter-mobile': '1rem', 'space-md': '1rem', 'space-xl': '2.5rem', 'space-sm': '0.5rem' }, fontFamily: { 'headline-md': ['Plus Jakarta Sans'], 'label-mono': ['JetBrains Mono'], 'body-md-medium': ['DM Sans'], 'label-mono-sm': ['JetBrains Mono'], 'body-lg': ['DM Sans'], 'headline-lg-mobile': ['Plus Jakarta Sans'], 'body-sm': ['DM Sans'], 'display-lg-mobile': ['Plus Jakarta Sans'], 'headline-lg': ['Plus Jakarta Sans'], 'headline-sm': ['Plus Jakarta Sans'], 'display-lg': ['Plus Jakarta Sans'], 'body-md': ['DM Sans'] }, fontSize: { 'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }], 'label-mono': ['13px', { lineHeight: '18px', letterSpacing: '0.02em', fontWeight: '500' }], 'body-md-medium': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '500' }], 'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }], 'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0em', fontWeight: '400' }], 'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }], 'body-sm': ['13px', { lineHeight: '20px', letterSpacing: '0.005em', fontWeight: '400' }], 'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }], 'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.025em', fontWeight: '700' }], 'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '400' }] } } } };</script><style>@layer base { html, body { width: 100vw; margin: 0; padding: 0; } body { overscroll-behavior: none; } .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); } .pt-safe { padding-top: env(safe-area-inset-top, 0px); } main > :first-child { margin-top: 0 !important; } main > :last-child { margin-bottom: 0 !important; } } ::-webkit-scrollbar { display: none; }</style><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased selection:bg-primary/10 selection:text-primary" data-stitch-vh="min-h-[884px]===min-h-screen"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-gutter-mobile flex items-center justify-between"><div class="flex flex-col justify-center select-none"><div class="flex items-center gap-space-xs"><span class="font-headline-sm text-headline-sm text-primary tracking-tight font-bold">CoPED</span><span class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">PULSE</span><span class="w-1.5 h-1.5 rounded-full bg-primary-container ml-0.5"></span></div><span class="font-label-mono-sm text-label-mono-sm text-on-surface-variant truncate max-w-[210px]">Universiti Utara Malaysia · Lifelong Learning</span></div><div class="flex items-center gap-space-xs"><button aria-label="Notifications" class="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors"><span class="material-symbols-outlined text-[22px]">notifications</span></button><img alt="Ahmad Abbas" class="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-outline-variant/40" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ"></div></div></header><main class="flex-1 w-full bg-surface pt-20 pb-24 px-gutter-mobile flex flex-col"><div class="flex flex-col w-full pb-6 space-y-6">
<!-- Clean Profile Header -->
<section class="w-full bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3">
<div class="flex items-center gap-3.5 min-w-0">
<img class="w-14 h-14 rounded-full object-cover shrink-0" data-alt="Portrait photo of Ahmad Abbas" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ">
<div class="min-w-0 flex flex-col">
<h1 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">Ahmad Abbas</h1>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">ahmad.t1@moe-dl.edu.my</p>
</div>
</div>
<button aria-label="Tetapan Akaun" class="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-low text-secondary hover:text-on-surface transition-colors" id="btnSettings">
<span class="material-symbols-outlined text-[20px]">settings</span>
</button>
</section>
<!-- Clean 3-Stat Row -->
<section aria-label="Statistik Pembelajaran" class="w-full grid grid-cols-3 gap-3">
<div class="bg-surface-container-lowest rounded-2xl p-3.5 flex flex-col items-center text-center shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
<span class="font-headline-sm text-headline-sm text-on-surface font-bold">7 Hari</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Rentetan</span>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-3.5 flex flex-col items-center text-center shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
<span class="font-headline-sm text-headline-sm text-primary font-bold">2</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Sijil</span>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-3.5 flex flex-col items-center text-center shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
<span class="font-headline-sm text-headline-sm text-on-surface font-bold">28 Jam</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Belajar</span>
</div>
</section>
<!-- Certificates Section -->
<section class="flex flex-col gap-3">
<h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Sijil Rasmi (2)</h2>
<!-- Certificate Card 1 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3">
<div class="flex flex-col gap-1">
<h3 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold leading-snug">
          Matematik Tingkatan 1 KSSM: Nombor Nisbah &amp; Algebra
        </h3>
<p class="font-body-sm text-body-sm text-on-surface-variant">
          Tamat 30 Nov 2026 · <span class="text-tertiary font-medium">100%</span>
</p>
</div>
<div class="flex items-center gap-2">
<button class="flex-1 h-10 rounded-xl bg-primary-container text-on-primary font-body-sm font-medium flex items-center justify-center gap-1.5 hover:bg-primary transition-colors" onclick="handleCertificateModal(&#39;Matematik Tingkatan 1 KSSM: Nombor Nisbah &amp; Algebra&#39;, &#39;COPED-MTH-014&#39;, &#39;30 Nov 2026&#39;, &#39;100%&#39;)">
<span class="material-symbols-outlined text-[18px]">verified</span>
<span>Lihat Sijil</span>
</button>
<button aria-label="Kongsi sijil" class="w-10 h-10 rounded-xl bg-surface-container-low text-on-surface flex items-center justify-center hover:bg-surface-container transition-colors" onclick="handleShare(&#39;Matematik Tingkatan 1 KSSM: Nombor Nisbah &amp; Algebra&#39;, &#39;COPED-MTH-014&#39;)">
<span class="material-symbols-outlined text-[18px]">share</span>
</button>
</div>
</article>
<!-- Certificate Card 2 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3">
<div class="flex flex-col gap-1">
<h3 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold leading-snug">
          Keselamatan Siber &amp; Perlindungan Data Maritim
        </h3>
<p class="font-body-sm text-body-sm text-on-surface-variant">
          Tamat 18 Nov 2026 · <span class="text-tertiary font-medium">100%</span>
</p>
</div>
<div class="flex items-center gap-2">
<button class="flex-1 h-10 rounded-xl bg-primary-container text-on-primary font-body-sm font-medium flex items-center justify-center gap-1.5 hover:bg-primary transition-colors" onclick="handleCertificateModal(&#39;Keselamatan Siber &amp; Perlindungan Data Maritim&#39;, &#39;UUM-CYB-998&#39;, &#39;18 Nov 2026&#39;, &#39;100%&#39;)">
<span class="material-symbols-outlined text-[18px]">verified</span>
<span>Lihat Sijil</span>
</button>
<button aria-label="Kongsi sijil" class="w-10 h-10 rounded-xl bg-surface-container-low text-on-surface flex items-center justify-center hover:bg-surface-container transition-colors" onclick="handleShare(&#39;Keselamatan Siber &amp; Perlindungan Data Maritim&#39;, &#39;UUM-CYB-998&#39;)">
<span class="material-symbols-outlined text-[18px]">share</span>
</button>
</div>
</article>
</section>
<!-- Interactive Certificate Viewer Modal -->
<dialog class="w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-surface-container-lowest text-on-surface p-6 shadow-2xl backdrop:bg-inverse-surface/40" id="certDialog">
<div class="flex flex-col items-center text-center space-y-4">
<div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[28px]">school</span>
</div>
<div>
<span class="text-[11px] text-primary uppercase font-bold tracking-wider">Sijil Rasmi UUM</span>
<h4 class="font-headline-sm text-headline-sm text-on-surface mt-1" id="modalCourseTitle">Tajuk Kursus</h4>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Ahmad Abbas</p>
</div>
<div class="w-full bg-surface-container-low rounded-xl p-3 flex flex-col space-y-1.5 font-body-sm text-left">
<div class="flex justify-between">
<span class="text-on-surface-variant">ID Sijil</span>
<span class="text-on-surface font-semibold" id="modalCertId">COPED-XXXX</span>
</div>
<div class="flex justify-between">
<span class="text-on-surface-variant">Tarikh</span>
<span class="text-on-surface" id="modalCertDate">--</span>
</div>
<div class="flex justify-between">
<span class="text-on-surface-variant">Keputusan</span>
<span class="text-tertiary font-semibold" id="modalCertGrade">100%</span>
</div>
</div>
<div class="w-full flex flex-col gap-2 pt-1">
<button class="h-11 w-full rounded-xl bg-primary-container text-on-primary font-body-sm font-medium flex items-center justify-center gap-1.5" id="btnDownloadMock">
<span class="material-symbols-outlined text-[18px]">download</span>
          Muat Turun PDF
        </button>
<button class="h-11 w-full rounded-xl bg-surface-container-low text-on-surface font-body-sm font-medium flex items-center justify-center" onclick="document.getElementById(&#39;certDialog&#39;).close()">
          Tutup
        </button>
</div>
</div>
</dialog>
<!-- Interactive Feedback Toast -->
<div class="hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface font-body-sm text-body-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2" id="toastMessage">
<span class="material-symbols-outlined text-[18px] text-tertiary-fixed">check_circle</span>
<span id="toastText">Pautan berjaya disalin!</span>
</div>
</div>
<script>
  function showToast(message) {
    const toast = document.getElementById('toastMessage');
    const toastText = document.getElementById('toastText');
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 2500);
  }

function handleCertificateModal(title, certId, date, grade) {
const dialog = document.getElementById('certDialog');
if (!dialog) return;
document.getElementById('modalCourseTitle').textContent = title;
document.getElementById('modalCertId').textContent = certId;
document.getElementById('modalCertDate').textContent = date;
document.getElementById('modalCertGrade').textContent = grade;
dialog.showModal();
}

function handleShare(title, certId) {
if (navigator.share) {
navigator.share({
title: title,
text: `Lihat sijil rasmi saya di UUM CoPED PULSE: ${title} (${certId})`,
url: window\.location.href,
}).catch(() => {});
} else if (navigator.clipboard) {
navigator.clipboard.writeText(`Sijil UUM CoPED: ${title} [${certId}]`).then(() => {
showToast('Pautan sijil disalin!');
});
} else {
showToast('Pautan dikongsi!');
}
}

document.getElementById('btnSettings')?.addEventListener('click', () => {
showToast('Membuka Tetapan Akaun...');
});

document.getElementById('btnDownloadMock')?.addEventListener('click', () => {
showToast('Memuat turun PDF sijil...');
setTimeout(() => {
document.getElementById('certDialog')?.close();
}, 1200);
});
</script></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]" data-active-classes="bg-surface-container-high text-primary font-body-md-medium"><div class="flex justify-around items-center h-16 px-space-xs"><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="catalog" href="#"><span class="material-symbols-outlined text-[22px]">explore</span><span class="font-label-mono-sm text-label-mono-sm">Catalog</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="pathways" href="#"><span class="material-symbols-outlined text-[22px]">school</span><span class="font-label-mono-sm text-label-mono-sm">Pathways</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="my-courses" href="#"><span class="material-symbols-outlined text-[22px]">menu_book</span><span class="font-label-mono-sm text-label-mono-sm">Courses</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="search" href="#"><span class="material-symbols-outlined text-[22px]">search</span><span class="font-label-mono-sm text-label-mono-sm">Search</span></a><a aria-current="page" class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl transition-all gap-0.5 bg-surface-container-high text-primary font-body-md-medium" data-path="profile" href="#"><span class="material-symbols-outlined text-[22px]">person</span><span class="font-label-mono-sm text-label-mono-sm">Profile</span></a></div></nav></body></html>

<!-- CoPED PULSE - My Courses (Standardised) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_tab" name="shell-type"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: 'class', theme: { extend: { colors: { 'primary-container': '#1d4ed8', 'primary': '#0037b0', 'surface-container-highest': '#dae2fd', 'surface-container-high': '#e2e7ff', 'secondary': '#515f74', 'surface-container-low': '#f2f3ff', 'error': '#ba1a1a', 'inverse-surface': '#283044', 'surface': '#faf8ff', 'outline': '#747686', 'outline-variant': '#c4c5d7', 'on-error-container': '#93000a', 'tertiary-container': '#006948', 'surface-container': '#eaedff', 'on-surface-variant': '#434655', 'on-secondary-fixed': '#0d1c2e', 'on-primary': '#ffffff', 'surface-container-lowest': '#ffffff', 'tertiary-fixed-dim': '#68dba9', 'error-container': '#ffdad6', 'on-tertiary-fixed-variant': '#005137', 'on-error': '#ffffff', 'secondary-fixed': '#d5e3fc', 'inverse-on-surface': '#eef0ff', 'on-secondary-container': '#57657a', 'on-secondary': '#ffffff', 'on-secondary-fixed-variant': '#3a485b', 'on-tertiary': '#ffffff', 'surface-dim': '#d2d9f4', 'on-primary-container': '#cad3ff', 'on-primary-fixed': '#001551', 'secondary-container': '#d5e3fc', 'surface-variant': '#dae2fd', 'on-primary-fixed-variant': '#0039b5', 'inverse-primary': '#b7c4ff', 'on-surface': '#131b2e', 'on-tertiary-fixed': '#002114', 'background': '#faf8ff', 'on-tertiary-container': '#76eab6', 'primary-fixed-dim': '#b7c4ff', 'on-background': '#131b2e', 'primary-fixed': '#dce1ff', 'surface-tint': '#2151da', 'tertiary-fixed': '#85f8c4', 'secondary-fixed-dim': '#b9c7df', 'surface-bright': '#faf8ff', 'tertiary': '#004f35' }, borderRadius: { 'DEFAULT': '0.25rem', 'lg': '0.5rem', 'xl': '0.75rem', 'full': '9999px' }, spacing: { 'margin-mobile': '1rem', 'gutter': '1.5rem', 'space-lg': '1.5rem', 'margin': '2rem', 'space-xs': '0.25rem', 'gutter-mobile': '1rem', 'space-md': '1rem', 'space-xl': '2.5rem', 'space-sm': '0.5rem' }, fontFamily: { 'headline-md': ['Plus Jakarta Sans'], 'label-mono': ['JetBrains Mono'], 'body-md-medium': ['DM Sans'], 'label-mono-sm': ['JetBrains Mono'], 'body-lg': ['DM Sans'], 'headline-lg-mobile': ['Plus Jakarta Sans'], 'body-sm': ['DM Sans'], 'display-lg-mobile': ['Plus Jakarta Sans'], 'headline-lg': ['Plus Jakarta Sans'], 'headline-sm': ['Plus Jakarta Sans'], 'display-lg': ['Plus Jakarta Sans'], 'body-md': ['DM Sans'] }, fontSize: { 'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }], 'label-mono': ['13px', { lineHeight: '18px', letterSpacing: '0.02em', fontWeight: '500' }], 'body-md-medium': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '500' }], 'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }], 'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0em', fontWeight: '400' }], 'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }], 'body-sm': ['13px', { lineHeight: '20px', letterSpacing: '0.005em', fontWeight: '400' }], 'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }], 'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.025em', fontWeight: '700' }], 'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '400' }] } } } };</script><style>@layer base { html, body { width: 100vw; margin: 0; padding: 0; } body { overscroll-behavior: none; } .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); } .pt-safe { padding-top: env(safe-area-inset-top, 0px); } main > :first-child { margin-top: 0 !important; } main > :last-child { margin-bottom: 0 !important; } } ::-webkit-scrollbar { display: none; }</style><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased selection:bg-primary/10 selection:text-primary" data-stitch-vh="min-h-[884px]===min-h-screen"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-gutter-mobile flex items-center justify-between"><div class="flex flex-col justify-center select-none"><div class="flex items-center gap-space-xs"><span class="font-headline-sm text-headline-sm text-primary tracking-tight font-bold">CoPED</span><span class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">PULSE</span><span class="w-1.5 h-1.5 rounded-full bg-primary-container ml-0.5"></span></div><span class="font-label-mono-sm text-label-mono-sm text-on-surface-variant truncate max-w-[210px]">Universiti Utara Malaysia · Lifelong Learning</span></div><div class="flex items-center gap-space-xs"><button aria-label="Notifications" class="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors"><span class="material-symbols-outlined text-[22px]">notifications</span></button><img alt="Ahmad Abbas" class="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-outline-variant/40" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ"></div></div></header><main class="flex-1 w-full bg-surface pt-20 pb-24 px-gutter-mobile flex flex-col"><div class="flex flex-col w-full pb-8 space-y-6">
<!-- Minimalist Header -->
<div class="flex flex-col gap-1">
<h1 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold tracking-tight">Kursus Saya</h1>
</div>
<!-- Clean Segmented Tab Switcher -->
<div class="flex items-center gap-1 p-1 bg-surface-container-low rounded-xl">
<button class="flex-1 py-2 px-3 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold text-center shadow-sm transition-all" id="tab-in-progress" onclick="switchTab(&#39;in-progress&#39;)">
      Aktif (3)
    </button>
<button class="flex-1 py-2 px-3 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" id="tab-completed" onclick="switchTab(&#39;completed&#39;)">
      Selesai (2)
    </button>
<button class="flex-1 py-2 px-3 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" id="tab-saved" onclick="switchTab(&#39;saved&#39;)">
      Disimpan
    </button>
</div>
<!-- Content State: In Progress -->
<div class="flex flex-col gap-5" id="content-in-progress">
<!-- Continue Learning Spotlight (AI - Cobalt) -->
<div class="flex flex-col bg-blue-50/55 border border-blue-200/80 rounded-2xl p-5 shadow-[0_2px_10px_rgba(29,78,216,0.06)] gap-4">
<div class="flex items-center justify-between">
<span class="px-2 py-0.5 rounded-full bg-blue-100/90 text-blue-700 text-[11px] font-semibold">AI &amp; Python · Sedang Diikuti</span>
<span class="text-[12px] font-semibold text-blue-700 tabular-nums">65%</span>
</div>
<div class="flex flex-col gap-1">
<h2 class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">
          Kecerdasan Buatan Generatif &amp; Python
        </h2>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">
          Seterusnya: 1.3 Pengendalian Gelung For &amp; While
        </p>
</div>
<div class="w-full h-2 bg-blue-100 rounded-full overflow-hidden">
<div class="h-full bg-blue-600 rounded-full transition-all duration-500" style="width: 65%;"></div>
</div>
<button class="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-body-md-medium text-body-sm rounded-xl flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all">
<span>Sambung Belajar</span>
<span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</div>
<!-- Other Active Courses -->
<div class="flex flex-col gap-3">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Kursus Lain</h3>
<!-- Progress Card 1: KSSM (Emerald) -->
<div class="flex flex-col bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] gap-2.5">
<div class="flex items-start justify-between gap-3">
<div class="flex flex-col gap-1">
<span class="self-start px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-800 text-[10px] font-semibold">Matematik KSSM</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold leading-snug">
            Matematik Tingkatan 1 KSSM
          </h4>
</div>
<span class="shrink-0 text-[12px] font-semibold text-emerald-700 tabular-nums">80%</span>
</div>
<div class="w-full h-1.5 bg-emerald-100 rounded-full overflow-hidden">
<div class="h-full bg-emerald-600 rounded-full" style="width: 80%;"></div>
</div>
<div class="flex items-center justify-between pt-0.5">
<span class="font-body-sm text-body-sm text-on-surface-variant">Pelajaran 4 / 5</span>
<button class="text-emerald-700 font-body-sm font-semibold flex items-center gap-0.5 hover:underline">
<span>Sambung</span>
<span class="material-symbols-outlined text-[16px]">chevron_right</span>
</button>
</div>
</div>
<!-- Progress Card 2: Tadbir Urus AI (Teal) -->
<div class="flex flex-col bg-teal-50/60 border border-teal-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] gap-2.5">
<div class="flex items-start justify-between gap-3">
<div class="flex flex-col gap-1">
<span class="self-start px-2 py-0.5 rounded-full bg-teal-100/90 text-teal-800 text-[10px] font-semibold">Tadbir Urus AI</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold leading-snug">
            Pengenalan Tadbir Urus AI &amp; PDPA
          </h4>
</div>
<span class="shrink-0 text-[12px] font-semibold text-teal-700 tabular-nums">30%</span>
</div>
<div class="w-full h-1.5 bg-teal-100 rounded-full overflow-hidden">
<div class="h-full bg-teal-600 rounded-full" style="width: 30%;"></div>
</div>
<div class="flex items-center justify-between pt-0.5">
<span class="font-body-sm text-body-sm text-on-surface-variant">Pelajaran 2 / 6</span>
<button class="text-teal-700 font-body-sm font-semibold flex items-center gap-0.5 hover:underline">
<span>Sambung</span>
<span class="material-symbols-outlined text-[16px]">chevron_right</span>
</button>
</div>
</div>
</div>
</div>
<!-- Content State: Completed View -->
<div class="hidden flex-col gap-3" id="content-completed">
<div class="flex flex-col bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] gap-2">
<span class="self-start px-2 py-0.5 rounded-full bg-tertiary-fixed text-tertiary text-[11px] font-semibold">Selesai</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold">
        Asas Pemikiran Komputasi &amp; Algoritma
      </h4>
<div class="flex items-center justify-between pt-1">
<span class="font-body-sm text-body-sm text-on-surface-variant">Gred A · 3 Kredit UUM</span>
<button class="text-primary font-body-sm font-semibold flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">download</span>
<span>Sijil</span>
</button>
</div>
</div>
<div class="flex flex-col bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] gap-2">
<span class="self-start px-2 py-0.5 rounded-full bg-tertiary-fixed text-tertiary text-[11px] font-semibold">Selesai</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold">
        Komunikasi Berimpak Tinggi
      </h4>
<div class="flex items-center justify-between pt-1">
<span class="font-body-sm text-body-sm text-on-surface-variant">Gred A- · 2 Kredit UUM</span>
<button class="text-primary font-body-sm font-semibold flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">download</span>
<span>Sijil</span>
</button>
</div>
</div>
</div>
<!-- Content State: Saved View -->
<div class="hidden flex-col items-center justify-center p-8 bg-surface-container-lowest rounded-2xl text-center shadow-[0_1px_4px_rgba(15,23,42,0.04)]" id="content-saved">
<div class="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-primary mb-3">
<span class="material-symbols-outlined text-[24px]">bookmark</span>
</div>
<h4 class="font-headline-sm text-headline-sm text-on-surface mb-1">Tiada Kursus Disimpan</h4>
<p class="font-body-sm text-body-sm text-on-surface-variant max-w-xs mb-4">
      Simpan kursus pilihan anda daripada katalog untuk akses pantas.
    </p>
<a class="h-10 px-4 rounded-xl bg-primary-container text-on-primary font-body-sm font-medium inline-flex items-center gap-1.5" href="#">
<span>Lihat Katalog</span>
<span class="material-symbols-outlined text-[16px]">arrow_forward</span>
</a>
</div>
</div>
<script>
  function switchTab(target) {
    const tabs = ['in-progress', 'completed', 'saved'];
    tabs.forEach(tab => {
      const btn = document.getElementById('tab-' + tab);
      const content = document.getElementById('content-' + tab);
      if (tab === target) {
        btn.classList.add('bg-surface-container-lowest', 'text-primary', 'shadow-sm', 'font-semibold');
        btn.classList.remove('text-secondary', 'font-medium');
        content.classList.remove('hidden');
        content.classList.add('flex');
      } else {
        btn.classList.remove('bg-surface-container-lowest', 'text-primary', 'shadow-sm', 'font-semibold');
        btn.classList.add('text-secondary', 'font-medium');
        content.classList.remove('flex');
        content.classList.add('hidden');
      }
    });
  }
</script></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]" data-active-classes="bg-surface-container-high text-primary font-body-md-medium"><div class="flex justify-around items-center h-16 px-space-xs"><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="catalog" href="#"><span class="material-symbols-outlined text-[22px]">explore</span><span class="font-label-mono-sm text-label-mono-sm">Catalog</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="pathways" href="#"><span class="material-symbols-outlined text-[22px]">school</span><span class="font-label-mono-sm text-label-mono-sm">Pathways</span></a><a aria-current="page" class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl transition-all gap-0.5 bg-surface-container-high text-primary font-body-md-medium" data-path="my-courses" href="#"><span class="material-symbols-outlined text-[22px]">menu_book</span><span class="font-label-mono-sm text-label-mono-sm">Courses</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="search" href="#"><span class="material-symbols-outlined text-[22px]">search</span><span class="font-label-mono-sm text-label-mono-sm">Search</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="profile" href="#"><span class="material-symbols-outlined text-[22px]">person</span><span class="font-label-mono-sm text-label-mono-sm">Profile</span></a></div></nav></body></html>

<!-- CoPED PULSE - Search (Standardised) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_tab" name="shell-type"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: 'class', theme: { extend: { colors: { 'primary-container': '#1d4ed8', 'primary': '#0037b0', 'surface-container-highest': '#dae2fd', 'surface-container-high': '#e2e7ff', 'secondary': '#515f74', 'surface-container-low': '#f2f3ff', 'error': '#ba1a1a', 'inverse-surface': '#283044', 'surface': '#faf8ff', 'outline': '#747686', 'outline-variant': '#c4c5d7', 'on-error-container': '#93000a', 'tertiary-container': '#006948', 'surface-container': '#eaedff', 'on-surface-variant': '#434655', 'on-secondary-fixed': '#0d1c2e', 'on-primary': '#ffffff', 'surface-container-lowest': '#ffffff', 'tertiary-fixed-dim': '#68dba9', 'error-container': '#ffdad6', 'on-tertiary-fixed-variant': '#005137', 'on-error': '#ffffff', 'secondary-fixed': '#d5e3fc', 'inverse-on-surface': '#eef0ff', 'on-secondary-container': '#57657a', 'on-secondary': '#ffffff', 'on-secondary-fixed-variant': '#3a485b', 'on-tertiary': '#ffffff', 'surface-dim': '#d2d9f4', 'on-primary-container': '#cad3ff', 'on-primary-fixed': '#001551', 'secondary-container': '#d5e3fc', 'surface-variant': '#dae2fd', 'on-primary-fixed-variant': '#0039b5', 'inverse-primary': '#b7c4ff', 'on-surface': '#131b2e', 'on-tertiary-fixed': '#002114', 'background': '#faf8ff', 'on-tertiary-container': '#76eab6', 'primary-fixed-dim': '#b7c4ff', 'on-background': '#131b2e', 'primary-fixed': '#dce1ff', 'surface-tint': '#2151da', 'tertiary-fixed': '#85f8c4', 'secondary-fixed-dim': '#b9c7df', 'surface-bright': '#faf8ff', 'tertiary': '#004f35' }, borderRadius: { 'DEFAULT': '0.25rem', 'lg': '0.5rem', 'xl': '0.75rem', 'full': '9999px' }, spacing: { 'margin-mobile': '1rem', 'gutter': '1.5rem', 'space-lg': '1.5rem', 'margin': '2rem', 'space-xs': '0.25rem', 'gutter-mobile': '1rem', 'space-md': '1rem', 'space-xl': '2.5rem', 'space-sm': '0.5rem' }, fontFamily: { 'headline-md': ['Plus Jakarta Sans'], 'label-mono': ['JetBrains Mono'], 'body-md-medium': ['DM Sans'], 'label-mono-sm': ['JetBrains Mono'], 'body-lg': ['DM Sans'], 'headline-lg-mobile': ['Plus Jakarta Sans'], 'body-sm': ['DM Sans'], 'display-lg-mobile': ['Plus Jakarta Sans'], 'headline-lg': ['Plus Jakarta Sans'], 'headline-sm': ['Plus Jakarta Sans'], 'display-lg': ['Plus Jakarta Sans'], 'body-md': ['DM Sans'] }, fontSize: { 'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }], 'label-mono': ['13px', { lineHeight: '18px', letterSpacing: '0.02em', fontWeight: '500' }], 'body-md-medium': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '500' }], 'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }], 'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0em', fontWeight: '400' }], 'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }], 'body-sm': ['13px', { lineHeight: '20px', letterSpacing: '0.005em', fontWeight: '400' }], 'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }], 'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.025em', fontWeight: '700' }], 'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '400' }] } } } };</script><style>@layer base { html, body { width: 100vw; margin: 0; padding: 0; } body { overscroll-behavior: none; } .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); } .pt-safe { padding-top: env(safe-area-inset-top, 0px); } main > :first-child { margin-top: 0 !important; } main > :last-child { margin-bottom: 0 !important; } } ::-webkit-scrollbar { display: none; }</style><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased selection:bg-primary/10 selection:text-primary" data-stitch-vh="min-h-[884px]===min-h-screen"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-gutter-mobile flex items-center justify-between"><div class="flex flex-col justify-center select-none"><div class="flex items-center gap-space-xs"><span class="font-headline-sm text-headline-sm text-primary tracking-tight font-bold">CoPED</span><span class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">PULSE</span><span class="w-1.5 h-1.5 rounded-full bg-primary-container ml-0.5"></span></div><span class="font-label-mono-sm text-label-mono-sm text-on-surface-variant truncate max-w-[210px]">Universiti Utara Malaysia · Lifelong Learning</span></div><div class="flex items-center gap-space-xs"><button aria-label="Notifications" class="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors"><span class="material-symbols-outlined text-[22px]">notifications</span></button><img alt="Ahmad Abbas" class="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-outline-variant/40" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ"></div></div></header><main class="flex-1 w-full bg-surface pt-20 pb-24 px-gutter-mobile flex flex-col"><div class="flex flex-col w-full pb-8 space-y-5">
<!-- Minimalist Title -->
<h1 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold tracking-tight">Carian</h1>
<!-- Clean Search Input -->
<div class="relative flex items-center w-full h-12 bg-surface-container-lowest rounded-xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] focus-within:ring-2 focus-within:ring-primary-container/20 transition-all">
<span class="material-symbols-outlined text-secondary ml-3.5 mr-2 text-[20px] shrink-0 select-none">search</span>
<input aria-label="Cari kursus atau modul" class="w-full h-full bg-transparent font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none pr-10" id="search-input" placeholder="Cari kursus, pensyarah, topik..." type="text" value="Python">
<button aria-label="Kosongkan carian" class="absolute right-2.5 w-7 h-7 flex items-center justify-center rounded-full text-secondary hover:text-on-surface hover:bg-surface-container transition-colors" id="clear-btn" type="button">
<span class="material-symbols-outlined text-[18px]">close</span>
</button>
</div>
<!-- Clean Filter Chips -->
<div class="w-full overflow-x-auto no-scrollbar -mx-gutter-mobile px-gutter-mobile flex items-center gap-2 py-0.5">
<button class="filter-chip px-4 h-9 rounded-full font-body-sm font-medium bg-primary-container text-on-primary shrink-0 transition-all" data-filter="all">
      Semua
    </button>
<button class="filter-chip px-4 h-9 rounded-full font-body-sm font-medium bg-surface-container-lowest text-secondary hover:text-on-surface shrink-0 transition-all" data-filter="micro">
      Mikrokredential
    </button>
<button class="filter-chip px-4 h-9 rounded-full font-body-sm font-medium bg-surface-container-lowest text-secondary hover:text-on-surface shrink-0 transition-all" data-filter="free">
      Percuma
    </button>
<button class="filter-chip px-4 h-9 rounded-full font-body-sm font-medium bg-surface-container-lowest text-secondary hover:text-on-surface shrink-0 transition-all" data-filter="lecturer">
      Pensyarah
    </button>
</div>
<!-- Simple Result Count -->
<p class="font-body-sm text-body-sm text-on-surface-variant">
    3 hasil untuk <span class="text-on-surface font-semibold">&#34;Python&#34;</span>
</p>
<!-- Clean Search Results List -->
<section class="flex flex-col gap-3" id="results-container">
<!-- Result Card 1 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-2 hover:shadow-md transition-all cursor-pointer">
<h2 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold leading-snug">
        Kecerdasan Buatan Generatif &amp; Python
      </h2>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">
        Dr. Farhan Hakim · Mikrokredential
      </p>
<div class="flex items-center justify-between pt-1">
<div class="flex items-center gap-2 text-[12px] font-medium">
<span class="inline-flex items-center gap-0.5 text-on-surface">
<span class="material-symbols-outlined text-[14px] text-tertiary-container" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
            5.0
          </span>
<span class="text-outline">·</span>
<span class="text-tertiary font-semibold">Percuma</span>
</div>
<span class="text-primary font-body-sm font-semibold flex items-center gap-0.5">
          Lihat <span class="material-symbols-outlined text-[16px]">chevron_right</span>
</span>
</div>
</article>
<!-- Result Card 2 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-2 hover:shadow-md transition-all cursor-pointer">
<h2 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold leading-snug">
        Automasi Pintar Python 3.12: Skrip Data
      </h2>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">
        Ts. Dr. Aris Danial · Amali Kod
      </p>
<div class="flex items-center justify-between pt-1">
<div class="flex items-center gap-2 text-[12px] font-medium">
<span class="inline-flex items-center gap-0.5 text-on-surface">
<span class="material-symbols-outlined text-[14px] text-tertiary-container" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
            4.9
          </span>
<span class="text-outline">·</span>
<span class="text-tertiary font-semibold">Percuma</span>
</div>
<span class="text-primary font-body-sm font-semibold flex items-center gap-0.5">
          Lihat <span class="material-symbols-outlined text-[16px]">chevron_right</span>
</span>
</div>
</article>
<!-- Result Card 3 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-2 hover:shadow-md transition-all cursor-pointer">
<h2 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold leading-snug">
        Struktur Kawalan Python &amp; Algoritma Asas
      </h2>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">
        Pusat Pengajian Pengkomputeran · Asas
      </p>
<div class="flex items-center justify-between pt-1">
<div class="flex items-center gap-2 text-[12px] font-medium">
<span class="inline-flex items-center gap-0.5 text-on-surface">
<span class="material-symbols-outlined text-[14px] text-tertiary-container" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
            4.7
          </span>
<span class="text-outline">·</span>
<span class="text-tertiary font-semibold">Percuma</span>
</div>
<span class="text-primary font-body-sm font-semibold flex items-center gap-0.5">
          Lihat <span class="material-symbols-outlined text-[16px]">chevron_right</span>
</span>
</div>
</article>
</section>
<!-- Minimal Popular Searches -->
<section class="flex flex-col gap-2.5 pt-2">
<span class="font-body-sm text-body-sm text-on-surface-variant font-medium">Carian Popular</span>
<div class="flex flex-wrap gap-2">
<button class="tag-pill px-3.5 py-1.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-body-sm hover:text-primary transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        Machine Learning
      </button>
<button class="tag-pill px-3.5 py-1.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-body-sm hover:text-primary transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        Prompt Engineering
      </button>
<button class="tag-pill px-3.5 py-1.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-body-sm hover:text-primary transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        KSSM
      </button>
<button class="tag-pill px-3.5 py-1.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-body-sm hover:text-primary transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        UUM Credit
      </button>
</div>
</section>
<script>
    (function() {
      const searchInput = document.getElementById('search-input');
      const clearBtn = document.getElementById('clear-btn');
      const filterChips = document.querySelectorAll('.filter-chip');
      const tagPills = document.querySelectorAll('.tag-pill');

```
  if (clearBtn && searchInput) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchInput.focus();
    });
  }

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => {
        c.className = 'filter-chip px-4 h-9 rounded-full font-body-sm font-medium bg-surface-container-lowest text-secondary hover:text-on-surface shrink-0 transition-all';
      });
      chip.className = 'filter-chip px-4 h-9 rounded-full font-body-sm font-medium bg-primary-container text-on-primary shrink-0 transition-all';
    });
  });

  tagPills.forEach(pill => {
    pill.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = pill.innerText.trim();
        searchInput.focus();
      }
    });
  });
})();
```

  </script>
</div></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]" data-active-classes="bg-surface-container-high text-primary font-body-md-medium"><div class="flex justify-around items-center h-16 px-space-xs"><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="catalog" href="#"><span class="material-symbols-outlined text-[22px]">explore</span><span class="font-label-mono-sm text-label-mono-sm">Catalog</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="pathways" href="#"><span class="material-symbols-outlined text-[22px]">school</span><span class="font-label-mono-sm text-label-mono-sm">Pathways</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="my-courses" href="#"><span class="material-symbols-outlined text-[22px]">menu_book</span><span class="font-label-mono-sm text-label-mono-sm">Courses</span></a><a aria-current="page" class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl transition-all gap-0.5 bg-surface-container-high text-primary font-body-md-medium" data-path="search" href="#"><span class="material-symbols-outlined text-[22px]">search</span><span class="font-label-mono-sm text-label-mono-sm">Search</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="profile" href="#"><span class="material-symbols-outlined text-[22px]">person</span><span class="font-label-mono-sm text-label-mono-sm">Profile</span></a></div></nav></body></html>

so this the main interface
//////////////////////////////////

<!-- Course Detail - Outcomes Tab (Active) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_stack" name="shell-type"><title>Course Detail - Outcomes</title><link href="https://fonts.googleapis.com" rel="preconnect"><link crossorigin href="https://fonts.gstatic.com" rel="preconnect"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&amp;family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&amp;family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><style>@layer base{html,body{width:100%;margin:0;padding:0;background-color:#faf8ff;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}.pr-safe{padding-right:env(safe-area-inset-right,0px);}.pl-safe{padding-left:env(safe-area-inset-left,0px);}}::-webkit-scrollbar{display:none;}</style><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "inverse-on-surface": "#eef0ff", "surface-container-high": "#e2e7ff", "on-primary": "#ffffff", "outline-variant": "#c4c5d7", "secondary-fixed-dim": "#b9c7df", "primary-fixed": "#dce1ff", "on-surface": "#131b2e", "outline": "#747686", "primary-fixed-dim": "#b7c4ff", "on-tertiary-container": "#76eab6", "surface-container": "#eaedff", "surface": "#faf8ff", "on-secondary-container": "#57657a", "on-error": "#ffffff", "tertiary-fixed-dim": "#68dba9", "surface-dim": "#d2d9f4", "on-tertiary-fixed-variant": "#005137", "inverse-primary": "#b7c4ff", "primary-container": "#1d4ed8", "error": "#ba1a1a", "secondary-fixed": "#d5e3fc", "on-error-container": "#93000a", "error-container": "#ffdad6", "tertiary-fixed": "#85f8c4", "on-primary-fixed": "#001551", "inverse-surface": "#283044", "tertiary": "#004f35", "surface-tint": "#2151da", "surface-container-low": "#f2f3ff", "secondary": "#515f74", "on-secondary-fixed-variant": "#3a485b", "primary": "#0037b0", "background": "#faf8ff", "surface-container-lowest": "#ffffff", "on-tertiary-fixed": "#002114", "secondary-container": "#d5e3fc", "tertiary-container": "#006948", "surface-variant": "#dae2fd", "on-tertiary": "#ffffff", "surface-container-highest": "#dae2fd", "on-surface-variant": "#434655", "on-primary-fixed-variant": "#0039b5", "on-secondary": "#ffffff", "surface-bright": "#faf8ff", "on-primary-container": "#cad3ff", "on-secondary-fixed": "#0d1c2e", "on-background": "#131b2e" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "space-lg": "1.5rem", "space-xl": "2.5rem", "gutter-mobile": "1rem", "space-sm": "0.5rem", "gutter": "1.5rem", "margin-mobile": "1rem", "margin": "2rem", "space-xs": "0.25rem", "space-md": "1rem" }, "fontFamily": { "headline-md": ["Plus Jakarta Sans"], "display-lg-mobile": ["Plus Jakarta Sans"], "label-mono": ["JetBrains Mono"], "headline-lg": ["Plus Jakarta Sans"], "body-sm": ["DM Sans"], "label-mono-sm": ["JetBrains Mono"], "body-lg": ["DM Sans"], "display-lg": ["Plus Jakarta Sans"], "headline-lg-mobile": ["Plus Jakarta Sans"], "body-md": ["DM Sans"], "headline-sm": ["Plus Jakarta Sans"], "body-md-medium": ["DM Sans"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "-0.015em", "fontWeight": "600" }], "display-lg-mobile": ["30px", { "lineHeight": "36px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-mono": ["13px", { "lineHeight": "18px", "letterSpacing": "0.02em", "fontWeight": "500" }], "headline-lg": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-sm": ["13px", { "lineHeight": "20px", "letterSpacing": "0.005em", "fontWeight": "400" }], "label-mono-sm": ["11px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "500" }], "body-lg": ["16px", { "lineHeight": "26px", "letterSpacing": "0em", "fontWeight": "400" }], "display-lg": ["40px", { "lineHeight": "48px", "letterSpacing": "-0.025em", "fontWeight": "700" }], "headline-lg-mobile": ["24px", { "lineHeight": "32px", "letterSpacing": "-0.015em", "fontWeight": "700" }], "body-md": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "body-md-medium": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "500" }] } } } };</script><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
</head><body class="bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-[884px]" data-stitch-vh="min-h-[884px]===min-h-screen">
<!-- Minimal Contextual Top Bar -->
<header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
<div class="h-16 px-gutter-mobile flex items-center justify-between">
<button aria-label="Go back" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors" onclick="history.back()">
<span class="material-symbols-outlined text-[20px]">arrow_back</span>
</button>
<h1 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">Maklumat Kursus</h1>
<button aria-label="Bookmark Course" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
<span class="material-symbols-outlined text-[20px]">bookmark</span>
</button>
</div>
</header>
<main class="flex-1 w-full bg-surface pt-20 pb-28 px-gutter-mobile flex flex-col space-y-5">
<!-- Clean Compact Hero -->
<section class="flex flex-col gap-2.5 pt-1">
<div class="flex items-center justify-between">
<span class="px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary text-[11px] font-semibold">
        AI &amp; Python
      </span>
<div class="flex items-center gap-1 text-[13px] font-semibold text-on-surface">
<span class="material-symbols-outlined text-[15px] text-amber-500" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span>5.0</span>
<span class="text-on-surface-variant font-normal">(2)</span>
</div>
</div>
<h2 class="font-headline-md text-headline-md text-on-surface font-bold leading-snug tracking-tight">
      Kecerdasan Buatan Generatif &amp; Python
    </h2>
<div class="flex items-center gap-2">
<img alt="Dr. Farhan Hakim" class="w-6 h-6 rounded-full object-cover shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1pz_W97yC7RSvR3KpFXjDWfJwENB01PhtzVkNcoHrtS_3wIMmC2QIY84G_SugZiSAX9FqBqyhE8YVgHwNcNt_OK6-clTi9qoRcmrB-bpIZlItsIHa7WiIpq1UMRthiHHZ8vl3IzWLEliGf9J9UVj4TmY5_Q0dCQCgU_VfpZ5ZB1-pfO9BTJYcPK1jt9Uyc--IZkLHBqdBnEzN3F70B1ydenaP6K79EwxopisPKA">
<span class="font-body-sm text-body-sm text-on-surface-variant">Dr. Farhan Hakim · 6 Jam</span>
</div>
</section>
<!-- Clean 4-Tab Bar -->
<nav aria-label="Course Sections" class="flex items-center gap-1 p-1 bg-surface-container-low rounded-xl sticky top-16 z-30">
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Tentang
    </button>
<button aria-selected="true" class="flex-1 py-2 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm text-center transition-all" type="button">
      Hasil
    </button>
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Modul
    </button>
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Ulasan
    </button>
</nav>
<!-- Tab Content: Outcomes -->
<div class="flex flex-col gap-5">
<!-- 3 CLO Competency Cards -->
<section class="flex flex-col gap-3">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Hasil Pembelajaran (CLO)</h3>
<!-- CLO 01 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-2.5">
<div class="flex items-center gap-2.5">
<span class="w-7 h-7 rounded-lg bg-surface-container-low text-primary flex items-center justify-center text-[12px] font-bold shrink-0">01</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold">Automasi Pintar Python</h4>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Membina skrip automasi Python untuk memproses fail data dan pembersihan set data secara automatik.
        </p>
<div class="flex flex-wrap gap-1.5">
<span class="px-2.5 py-0.5 bg-surface-container-low rounded-full text-[11px] text-on-surface-variant font-medium">Python 3.12</span>
<span class="px-2.5 py-0.5 bg-surface-container-low rounded-full text-[11px] text-on-surface-variant font-medium">Pandas</span>
</div>
</article>
<!-- CLO 02 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-2.5">
<div class="flex items-center gap-2.5">
<span class="w-7 h-7 rounded-lg bg-surface-container-low text-primary flex items-center justify-center text-[12px] font-bold shrink-0">02</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold">Senibina Prompt &amp; Integrasi AI</h4>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Merangka teknik prompt engineering berstruktur bagi menjana analisis dan laporan berkualiti tinggi.
        </p>
<div class="flex flex-wrap gap-1.5">
<span class="px-2.5 py-0.5 bg-surface-container-low rounded-full text-[11px] text-on-surface-variant font-medium">Prompt Chaining</span>
<span class="px-2.5 py-0.5 bg-surface-container-low rounded-full text-[11px] text-on-surface-variant font-medium">API Integration</span>
</div>
</article>
<!-- CLO 03 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-2.5">
<div class="flex items-center gap-2.5">
<span class="w-7 h-7 rounded-lg bg-surface-container-low text-primary flex items-center justify-center text-[12px] font-bold shrink-0">03</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold">Etika &amp; Tadbir Urus AI</h4>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Melaksanakan aliran kerja AI beretika yang mematuhi standard tadbir urus digital dan privasi data PDPA.
        </p>
<div class="flex flex-wrap gap-1.5">
<span class="px-2.5 py-0.5 bg-surface-container-low rounded-full text-[11px] text-on-surface-variant font-medium">PDPA</span>
<span class="px-2.5 py-0.5 bg-surface-container-low rounded-full text-[11px] text-on-surface-variant font-medium">Etika AI</span>
</div>
</article>
</section>
<!-- Career Pathways -->
<section class="flex flex-col gap-3">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Peluang Kerjaya</h3>
<div class="bg-surface-container-lowest rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] divide-y divide-surface-container-low overflow-hidden">
<div class="p-3.5 flex flex-col gap-0.5">
<span class="font-body-sm font-semibold text-on-surface">Penganalisis Data &amp; Automasi</span>
<span class="text-[12px] text-on-surface-variant">Automasi ETL &amp; pelaporan operasi</span>
</div>
<div class="p-3.5 flex flex-col gap-0.5">
<span class="font-body-sm font-semibold text-on-surface">Jurutera Prompt AI Organisasi</span>
<span class="text-[12px] text-on-surface-variant">Pengoptimuman interaksi LLM</span>
</div>
<div class="p-3.5 flex flex-col gap-0.5">
<span class="font-body-sm font-semibold text-on-surface">Penyelaras Projek Digital</span>
<span class="text-[12px] text-on-surface-variant">Tadbir urus &amp; etika AI korporat</span>
</div>
</div>
</section>
<!-- Accreditation Note -->
<div class="bg-surface-container-low rounded-2xl p-4 flex items-center gap-3">
<span class="material-symbols-outlined text-primary text-[22px] shrink-0">verified</span>
<div class="flex flex-col">
<span class="font-body-sm font-semibold text-on-surface">Diiktiraf Senat UUM &amp; MQA</span>
<span class="text-[12px] text-on-surface-variant">MQF Tahap 6 · 3 Kredit</span>
</div>
</div>
</div>
</main>
<!-- Clean Sticky Bottom Bar -->
<div class="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md px-gutter-mobile py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
<div class="max-w-md mx-auto flex items-center justify-between gap-4">
<div class="flex flex-col">
<span class="text-[11px] text-on-surface-variant font-medium">Yuran kursus</span>
<div class="flex items-baseline gap-1.5">
<span class="font-headline-sm text-headline-sm font-bold text-tertiary">Percuma</span>
<span class="text-[12px] text-outline line-through">RM 249</span>
</div>
</div>
<button class="flex-1 h-12 px-5 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-md-medium text-body-sm font-semibold flex items-center justify-center gap-1.5" type="button">
<span>Daftar Kursus</span>
<span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</div>
</div>
</body></html>

<!-- Course Detail - About (Expanded Hero) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_stack" name="shell-type"><title>Course Detail - About</title><link href="https://fonts.googleapis.com" rel="preconnect"><link crossorigin href="https://fonts.gstatic.com" rel="preconnect"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&amp;family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&amp;family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><style>@layer base{html,body{width:100%;margin:0;padding:0;background-color:#faf8ff;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}.pr-safe{padding-right:env(safe-area-inset-right,0px);}.pl-safe{padding-left:env(safe-area-inset-left,0px);}}::-webkit-scrollbar{display:none;}</style><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "inverse-on-surface": "#eef0ff", "surface-container-high": "#e2e7ff", "on-primary": "#ffffff", "outline-variant": "#c4c5d7", "secondary-fixed-dim": "#b9c7df", "primary-fixed": "#dce1ff", "on-surface": "#131b2e", "outline": "#747686", "primary-fixed-dim": "#b7c4ff", "on-tertiary-container": "#76eab6", "surface-container": "#eaedff", "surface": "#faf8ff", "on-secondary-container": "#57657a", "on-error": "#ffffff", "tertiary-fixed-dim": "#68dba9", "surface-dim": "#d2d9f4", "on-tertiary-fixed-variant": "#005137", "inverse-primary": "#b7c4ff", "primary-container": "#1d4ed8", "error": "#ba1a1a", "secondary-fixed": "#d5e3fc", "on-error-container": "#93000a", "error-container": "#ffdad6", "tertiary-fixed": "#85f8c4", "on-primary-fixed": "#001551", "inverse-surface": "#283044", "tertiary": "#004f35", "surface-tint": "#2151da", "surface-container-low": "#f2f3ff", "secondary": "#515f74", "on-secondary-fixed-variant": "#3a485b", "primary": "#0037b0", "background": "#faf8ff", "surface-container-lowest": "#ffffff", "on-tertiary-fixed": "#002114", "secondary-container": "#d5e3fc", "tertiary-container": "#006948", "surface-variant": "#dae2fd", "on-tertiary": "#ffffff", "surface-container-highest": "#dae2fd", "on-surface-variant": "#434655", "on-primary-fixed-variant": "#0039b5", "on-secondary": "#ffffff", "surface-bright": "#faf8ff", "on-primary-container": "#cad3ff", "on-secondary-fixed": "#0d1c2e", "on-background": "#131b2e" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "space-lg": "1.5rem", "space-xl": "2.5rem", "gutter-mobile": "1rem", "space-sm": "0.5rem", "gutter": "1.5rem", "margin-mobile": "1rem", "margin": "2rem", "space-xs": "0.25rem", "space-md": "1rem" }, "fontFamily": { "headline-md": ["Plus Jakarta Sans"], "display-lg-mobile": ["Plus Jakarta Sans"], "label-mono": ["JetBrains Mono"], "headline-lg": ["Plus Jakarta Sans"], "body-sm": ["DM Sans"], "label-mono-sm": ["JetBrains Mono"], "body-lg": ["DM Sans"], "display-lg": ["Plus Jakarta Sans"], "headline-lg-mobile": ["Plus Jakarta Sans"], "body-md": ["DM Sans"], "headline-sm": ["Plus Jakarta Sans"], "body-md-medium": ["DM Sans"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "-0.015em", "fontWeight": "600" }], "display-lg-mobile": ["30px", { "lineHeight": "36px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-mono": ["13px", { "lineHeight": "18px", "letterSpacing": "0.02em", "fontWeight": "500" }], "headline-lg": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-sm": ["13px", { "lineHeight": "20px", "letterSpacing": "0.005em", "fontWeight": "400" }], "label-mono-sm": ["11px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "500" }], "body-lg": ["16px", { "lineHeight": "26px", "letterSpacing": "0em", "fontWeight": "400" }], "display-lg": ["40px", { "lineHeight": "48px", "letterSpacing": "-0.025em", "fontWeight": "700" }], "headline-lg-mobile": ["24px", { "lineHeight": "32px", "letterSpacing": "-0.015em", "fontWeight": "700" }], "body-md": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "body-md-medium": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "500" }] } } } };</script><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-[884px]" data-stitch-vh="min-h-[884px]===min-h-screen">
<!-- Minimal Contextual Top Bar -->
<header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
<div class="h-16 px-gutter-mobile flex items-center justify-between">
<button aria-label="Go back" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors" onclick="history.back()">
<span class="material-symbols-outlined text-[20px]">arrow_back</span>
</button>
<h1 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">Maklumat Kursus</h1>
<button aria-label="Bookmark Course" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
<span class="material-symbols-outlined text-[20px]">bookmark</span>
</button>
</div>
</header>
<main class="flex-1 w-full bg-surface pt-20 pb-28 px-gutter-mobile flex flex-col space-y-5">
<!-- Clean Compact Hero -->
<section class="flex flex-col gap-2.5 pt-1">
<div class="flex items-center justify-between">
<span class="px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary text-[11px] font-semibold">
        AI &amp; Python
      </span>
<div class="flex items-center gap-1 text-[13px] font-semibold text-on-surface">
<span class="material-symbols-outlined text-[15px] text-amber-500" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span>5.0</span>
<span class="text-on-surface-variant font-normal">(2)</span>
</div>
</div>
<h2 class="font-headline-md text-headline-md text-on-surface font-bold leading-snug tracking-tight">
      Kecerdasan Buatan Generatif &amp; Python
    </h2>
<div class="flex items-center gap-2">
<img alt="Dr. Farhan Hakim" class="w-6 h-6 rounded-full object-cover shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1pz_W97yC7RSvR3KpFXjDWfJwENB01PhtzVkNcoHrtS_3wIMmC2QIY84G_SugZiSAX9FqBqyhE8YVgHwNcNt_OK6-clTi9qoRcmrB-bpIZlItsIHa7WiIpq1UMRthiHHZ8vl3IzWLEliGf9J9UVj4TmY5_Q0dCQCgU_VfpZ5ZB1-pfO9BTJYcPK1jt9Uyc--IZkLHBqdBnEzN3F70B1ydenaP6K79EwxopisPKA">
<span class="font-body-sm text-body-sm text-on-surface-variant">Dr. Farhan Hakim · 6 Jam</span>
</div>
</section>
<!-- Clean 4-Tab Bar -->
<nav aria-label="Course Sections" class="flex items-center gap-1 p-1 bg-surface-container-low rounded-xl sticky top-16 z-30">
<button aria-selected="true" class="flex-1 py-2 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm text-center transition-all" type="button">
      Tentang
    </button>
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Hasil
    </button>
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Modul
    </button>
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Ulasan
    </button>
</nav>
<!-- Tab Content: About -->
<div class="flex flex-col gap-5">
<!-- About this course -->
<section class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-2">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Mengenai kursus ini</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
        Kuasai asas automasi pintar dan pemprograman Python moden untuk meningkatkan produktiviti kerja harian, analisis data pantas, dan integrasi AI.
      </p>
</section>
<!-- What you'll learn -->
<section class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-3">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Apa yang akan dipelajari</h3>
<ul class="space-y-2.5">
<li class="flex items-start gap-2.5">
<span class="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">check_circle</span>
<span class="font-body-sm text-body-sm text-on-surface">Bina skrip automasi Python untuk memproses data dan fail secara automatik.</span>
</li>
<li class="flex items-start gap-2.5">
<span class="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">check_circle</span>
<span class="font-body-sm text-body-sm text-on-surface">Rangka teknik prompt engineering berstruktur bagi menjana laporan berkualiti.</span>
</li>
<li class="flex items-start gap-2.5">
<span class="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">check_circle</span>
<span class="font-body-sm text-body-sm text-on-surface">Laksanakan aliran kerja AI beretika mengikut standard tadbir urus digital.</span>
</li>
</ul>
</section>
<!-- Details Grid (Minimal 2x2) -->
<section class="grid grid-cols-2 gap-3">
<div class="bg-surface-container-lowest rounded-2xl p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-0.5">
<span class="text-[12px] text-on-surface-variant">Standard Lulus</span>
<span class="font-body-sm font-semibold text-on-surface">100% penilaian</span>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-0.5">
<span class="text-[12px] text-on-surface-variant">Kurikulum</span>
<span class="font-body-sm font-semibold text-on-surface">3 modul · 6 jam</span>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-0.5">
<span class="text-[12px] text-on-surface-variant">Sijil</span>
<span class="font-body-sm font-semibold text-on-surface">Sijil Digital UUM</span>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-0.5">
<span class="text-[12px] text-on-surface-variant">Akreditasi</span>
<span class="font-body-sm font-semibold text-on-surface">Senat UUM &amp; MQA</span>
</div>
</section>
<!-- Instructor Card -->
<section class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center gap-3.5">
<img alt="Dr. Farhan Hakim" class="w-12 h-12 rounded-full object-cover shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD57hTfLwOkwP974qzjvgbnogOTMOSdB-tq9JZSKuG_Rnm8gn28WPRE5J2W23udwn_p8jcV2739c4xIE19K9wJDLkT92OgAQLJMbHMUyvWmWzANLRHBZVhiMlUrrna5-aFxHcx0YrWzJ9VvPbb0mSsErMYY0RSGR0DzF0ZQ7-pJGZ0MaD5XrP2rkKKshyW2DomFbV0_CXB32mQoUp9YZPaTsPAa7EaUrgkwQl7CCQ">
<div class="flex flex-col min-w-0">
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">Dr. Farhan Hakim</h4>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">Pensyarah Kanan AI Gunaan, UUM</p>
</div>
</section>
<!-- Before you enrol -->
<section class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-2">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Sebelum anda mendaftar</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant">· Kemahiran asas komputer &amp; internet</p>
<p class="font-body-sm text-body-sm text-on-surface-variant">· Tiada pengalaman pengaturcaraan diperlukan</p>
</section>
</div>
</main>
<!-- Clean Sticky Bottom Bar -->
<div class="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md px-gutter-mobile py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
<div class="max-w-md mx-auto flex items-center justify-between gap-4">
<div class="flex flex-col">
<span class="text-[11px] text-on-surface-variant font-medium">Yuran kursus</span>
<div class="flex items-baseline gap-1.5">
<span class="font-headline-sm text-headline-sm font-bold text-tertiary">Percuma</span>
<span class="text-[12px] text-outline line-through">RM 249</span>
</div>
</div>
<button class="flex-1 h-12 px-5 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-md-medium text-body-sm font-semibold flex items-center justify-center gap-1.5" type="button">
<span>Daftar Kursus</span>
<span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</div>
</div>
</body></html>

<!-- Course Detail - Modules (Syllabus Expanded) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_stack" name="shell-type"><title>Course Detail - Modules</title><link href="https://fonts.googleapis.com" rel="preconnect"><link crossorigin href="https://fonts.gstatic.com" rel="preconnect"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&amp;family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&amp;family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><style>@layer base{html,body{width:100%;margin:0;padding:0;background-color:#faf8ff;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}.pr-safe{padding-right:env(safe-area-inset-right,0px);}.pl-safe{padding-left:env(safe-area-inset-left,0px);}}::-webkit-scrollbar{display:none;}</style><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "inverse-on-surface": "#eef0ff", "surface-container-high": "#e2e7ff", "on-primary": "#ffffff", "outline-variant": "#c4c5d7", "secondary-fixed-dim": "#b9c7df", "primary-fixed": "#dce1ff", "on-surface": "#131b2e", "outline": "#747686", "primary-fixed-dim": "#b7c4ff", "on-tertiary-container": "#76eab6", "surface-container": "#eaedff", "surface": "#faf8ff", "on-secondary-container": "#57657a", "on-error": "#ffffff", "tertiary-fixed-dim": "#68dba9", "surface-dim": "#d2d9f4", "on-tertiary-fixed-variant": "#005137", "inverse-primary": "#b7c4ff", "primary-container": "#1d4ed8", "error": "#ba1a1a", "secondary-fixed": "#d5e3fc", "on-error-container": "#93000a", "error-container": "#ffdad6", "tertiary-fixed": "#85f8c4", "on-primary-fixed": "#001551", "inverse-surface": "#283044", "tertiary": "#004f35", "surface-tint": "#2151da", "surface-container-low": "#f2f3ff", "secondary": "#515f74", "on-secondary-fixed-variant": "#3a485b", "primary": "#0037b0", "background": "#faf8ff", "surface-container-lowest": "#ffffff", "on-tertiary-fixed": "#002114", "secondary-container": "#d5e3fc", "tertiary-container": "#006948", "surface-variant": "#dae2fd", "on-tertiary": "#ffffff", "surface-container-highest": "#dae2fd", "on-surface-variant": "#434655", "on-primary-fixed-variant": "#0039b5", "on-secondary": "#ffffff", "surface-bright": "#faf8ff", "on-primary-container": "#cad3ff", "on-secondary-fixed": "#0d1c2e", "on-background": "#131b2e" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "space-lg": "1.5rem", "space-xl": "2.5rem", "gutter-mobile": "1rem", "space-sm": "0.5rem", "gutter": "1.5rem", "margin-mobile": "1rem", "margin": "2rem", "space-xs": "0.25rem", "space-md": "1rem" }, "fontFamily": { "headline-md": ["Plus Jakarta Sans"], "display-lg-mobile": ["Plus Jakarta Sans"], "label-mono": ["JetBrains Mono"], "headline-lg": ["Plus Jakarta Sans"], "body-sm": ["DM Sans"], "label-mono-sm": ["JetBrains Mono"], "body-lg": ["DM Sans"], "display-lg": ["Plus Jakarta Sans"], "headline-lg-mobile": ["Plus Jakarta Sans"], "body-md": ["DM Sans"], "headline-sm": ["Plus Jakarta Sans"], "body-md-medium": ["DM Sans"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "-0.015em", "fontWeight": "600" }], "display-lg-mobile": ["30px", { "lineHeight": "36px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-mono": ["13px", { "lineHeight": "18px", "letterSpacing": "0.02em", "fontWeight": "500" }], "headline-lg": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-sm": ["13px", { "lineHeight": "20px", "letterSpacing": "0.005em", "fontWeight": "400" }], "label-mono-sm": ["11px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "500" }], "body-lg": ["16px", { "lineHeight": "26px", "letterSpacing": "0em", "fontWeight": "400" }], "display-lg": ["40px", { "lineHeight": "48px", "letterSpacing": "-0.025em", "fontWeight": "700" }], "headline-lg-mobile": ["24px", { "lineHeight": "32px", "letterSpacing": "-0.015em", "fontWeight": "700" }], "body-md": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "body-md-medium": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "500" }] } } } };</script><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-[884px]" data-stitch-vh="min-h-[884px]===min-h-screen">
<!-- Minimal Contextual Top Bar -->
<header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
<div class="h-16 px-gutter-mobile flex items-center justify-between">
<button aria-label="Go back" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors" onclick="history.back()">
<span class="material-symbols-outlined text-[20px]">arrow_back</span>
</button>
<h1 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">Maklumat Kursus</h1>
<button aria-label="Bookmark Course" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
<span class="material-symbols-outlined text-[20px]">bookmark</span>
</button>
</div>
</header>
<main class="flex-1 w-full bg-surface pt-20 pb-28 px-gutter-mobile flex flex-col space-y-5">
<!-- Clean Compact Hero -->
<section class="flex flex-col gap-2.5 pt-1">
<div class="flex items-center justify-between">
<span class="px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary text-[11px] font-semibold">
        AI &amp; Python
      </span>
<div class="flex items-center gap-1 text-[13px] font-semibold text-on-surface">
<span class="material-symbols-outlined text-[15px] text-amber-500" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span>5.0</span>
<span class="text-on-surface-variant font-normal">(2)</span>
</div>
</div>
<h2 class="font-headline-md text-headline-md text-on-surface font-bold leading-snug tracking-tight">
      Kecerdasan Buatan Generatif &amp; Python
    </h2>
<div class="flex items-center gap-2">
<img alt="Dr. Farhan Hakim" class="w-6 h-6 rounded-full object-cover shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1pz_W97yC7RSvR3KpFXjDWfJwENB01PhtzVkNcoHrtS_3wIMmC2QIY84G_SugZiSAX9FqBqyhE8YVgHwNcNt_OK6-clTi9qoRcmrB-bpIZlItsIHa7WiIpq1UMRthiHHZ8vl3IzWLEliGf9J9UVj4TmY5_Q0dCQCgU_VfpZ5ZB1-pfO9BTJYcPK1jt9Uyc--IZkLHBqdBnEzN3F70B1ydenaP6K79EwxopisPKA">
<span class="font-body-sm text-body-sm text-on-surface-variant">Dr. Farhan Hakim · 6 Jam</span>
</div>
</section>
<!-- Clean 4-Tab Bar -->
<nav aria-label="Course Sections" class="flex items-center gap-1 p-1 bg-surface-container-low rounded-xl sticky top-16 z-30">
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Tentang
    </button>
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Hasil
    </button>
<button aria-selected="true" class="flex-1 py-2 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm text-center transition-all" type="button">
      Modul
    </button>
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Ulasan
    </button>
</nav>
<!-- Modules Header -->
<div class="flex items-center justify-between">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Kandungan kursus</h3>
<span class="font-body-sm text-body-sm text-on-surface-variant">3 modul · 11 pelajaran</span>
</div>
<!-- Clean Accordion Stack -->
<div class="flex flex-col gap-3">
<!-- MODULE 1: EXPANDED -->
<div class="module-block bg-surface-container-lowest rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] overflow-hidden" data-expanded="true">
<button class="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-surface-container-low/40 transition-colors" onclick="toggleModule(this)" type="button">
<div class="flex items-center gap-3 min-w-0">
<span class="w-8 h-8 rounded-full bg-surface-container-low text-primary flex items-center justify-center font-bold text-[13px] shrink-0">1</span>
<div class="flex flex-col min-w-0">
<span class="font-body-md-medium text-body-sm text-on-surface font-semibold truncate">Asas Python &amp; Gelung</span>
<span class="text-[12px] text-on-surface-variant">5 pelajaran · 90 min</span>
</div>
</div>
<span class="material-symbols-outlined text-outline text-[20px] transition-transform duration-200 rotate-180 chevron-icon">expand_more</span>
</button>
<div class="module-content px-4 pb-4 space-y-2">
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<div class="flex items-center gap-2.5 min-w-0">
<span class="material-symbols-outlined text-[18px] text-primary shrink-0">play_circle</span>
<span class="font-body-sm text-body-sm text-on-surface truncate">1.1 Pengenalan Sintaks Python</span>
</div>
<span class="text-[12px] text-on-surface-variant shrink-0">15m</span>
</div>
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<div class="flex items-center gap-2.5 min-w-0">
<span class="material-symbols-outlined text-[18px] text-primary shrink-0">terminal</span>
<span class="font-body-sm text-body-sm text-on-surface truncate">1.2 Struktur Kawalan If-Else</span>
</div>
<span class="text-[12px] text-on-surface-variant shrink-0">20m</span>
</div>
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<div class="flex items-center gap-2.5 min-w-0">
<span class="material-symbols-outlined text-[18px] text-outline shrink-0">lock</span>
<span class="font-body-sm text-body-sm text-on-surface-variant truncate">1.3 Pengendalian Gelung For &amp; While</span>
</div>
<span class="text-[12px] text-on-surface-variant shrink-0">25m</span>
</div>
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<div class="flex items-center gap-2.5 min-w-0">
<span class="material-symbols-outlined text-[18px] text-outline shrink-0">lock</span>
<span class="font-body-sm text-body-sm text-on-surface-variant truncate">1.4 Fungsi &amp; Pengurusan Ralat</span>
</div>
<span class="text-[12px] text-on-surface-variant shrink-0">15m</span>
</div>
<div class="flex items-center justify-between p-2.5 rounded-xl bg-primary-fixed/40">
<div class="flex items-center gap-2.5 min-w-0">
<span class="material-symbols-outlined text-[18px] text-primary shrink-0">science</span>
<span class="font-body-sm text-body-sm text-on-surface font-medium truncate">1.5 Lab Sandbox: Uji Algoritma</span>
</div>
<span class="text-[12px] text-primary font-semibold shrink-0">15m</span>
</div>
</div>
</div>
<!-- MODULE 2: COLLAPSED -->
<div class="module-block bg-surface-container-lowest rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] overflow-hidden" data-expanded="false">
<button class="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-surface-container-low/40 transition-colors" onclick="toggleModule(this)" type="button">
<div class="flex items-center gap-3 min-w-0">
<span class="w-8 h-8 rounded-full bg-surface-container-low text-primary flex items-center justify-center font-bold text-[13px] shrink-0">2</span>
<div class="flex flex-col min-w-0">
<span class="font-body-md-medium text-body-sm text-on-surface font-semibold truncate">Kejuruteraan Prompt &amp; AI</span>
<span class="text-[12px] text-on-surface-variant">4 pelajaran · 75 min</span>
</div>
</div>
<span class="material-symbols-outlined text-outline text-[20px] transition-transform duration-200 chevron-icon">expand_more</span>
</button>
<div class="module-content px-4 pb-4 space-y-2 hidden">
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<span class="font-body-sm text-body-sm text-on-surface truncate">2.1 Teknik Zero-Shot &amp; Few-Shot</span>
<span class="text-[12px] text-on-surface-variant shrink-0">20m</span>
</div>
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<span class="font-body-sm text-body-sm text-on-surface truncate">2.2 Integrasi API dalam Python</span>
<span class="text-[12px] text-on-surface-variant shrink-0">25m</span>
</div>
</div>
</div>
<!-- MODULE 3: COLLAPSED -->
<div class="module-block bg-surface-container-lowest rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] overflow-hidden" data-expanded="false">
<button class="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-surface-container-low/40 transition-colors" onclick="toggleModule(this)" type="button">
<div class="flex items-center gap-3 min-w-0">
<span class="w-8 h-8 rounded-full bg-surface-container-low text-primary flex items-center justify-center font-bold text-[13px] shrink-0">3</span>
<div class="flex flex-col min-w-0">
<span class="font-body-md-medium text-body-sm text-on-surface font-semibold truncate">Penilaian Akhir &amp; Sijil</span>
<span class="text-[12px] text-on-surface-variant">2 pelajaran · 45 min</span>
</div>
</div>
<span class="material-symbols-outlined text-outline text-[20px] transition-transform duration-200 chevron-icon">expand_more</span>
</button>
<div class="module-content px-4 pb-4 space-y-2 hidden">
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<span class="font-body-sm text-body-sm text-on-surface truncate">3.1 Ujian Capstone Python</span>
<span class="text-[12px] text-on-surface-variant shrink-0">30m</span>
</div>
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<span class="font-body-sm text-body-sm text-on-surface truncate">3.2 Terbitan Sijil Rasmi</span>
<span class="text-[12px] text-on-surface-variant shrink-0">15m</span>
</div>
</div>
</div>
</div>
</main>
<!-- Clean Sticky Bottom Bar -->
<div class="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md px-gutter-mobile py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
<div class="max-w-md mx-auto flex items-center justify-between gap-4">
<div class="flex flex-col">
<span class="text-[11px] text-on-surface-variant font-medium">Yuran kursus</span>
<div class="flex items-baseline gap-1.5">
<span class="font-headline-sm text-headline-sm font-bold text-tertiary">Percuma</span>
<span class="text-[12px] text-outline line-through">RM 249</span>
</div>
</div>
<button class="flex-1 h-12 px-5 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-md-medium text-body-sm font-semibold flex items-center justify-center gap-1.5" type="button">
<span>Daftar Kursus</span>
<span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</div>
</div>
<script>
function toggleModule(button) {
  const moduleBlock = button.closest('.module-block');
  const content = moduleBlock.querySelector('.module-content');
  const chevron = button.querySelector('.chevron-icon');
  const isExpanded = moduleBlock.getAttribute('data-expanded') === 'true';

if (isExpanded) {
content.classList.add('hidden');
chevron.classList.remove('rotate-180');
moduleBlock.setAttribute('data-expanded', 'false');
} else {
content.classList.remove('hidden');
chevron.classList.add('rotate-180');
moduleBlock.setAttribute('data-expanded', 'true');
}
}
</script>

</body></html>

<!-- Course Detail - Mid-Swipe Transition -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_stack" name="shell-type"><title>Course Detail - Mid-Swipe Transition</title><link href="https://fonts.googleapis.com" rel="preconnect"><link crossorigin href="https://fonts.gstatic.com" rel="preconnect"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&amp;family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&amp;family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><style>@layer base{html,body{width:100%;margin:0;padding:0;background-color:#faf8ff;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}.pr-safe{padding-right:env(safe-area-inset-right,0px);}.pl-safe{padding-left:env(safe-area-inset-left,0px);}}::-webkit-scrollbar{display:none;}</style><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "inverse-on-surface": "#eef0ff", "surface-container-high": "#e2e7ff", "on-primary": "#ffffff", "outline-variant": "#c4c5d7", "secondary-fixed-dim": "#b9c7df", "primary-fixed": "#dce1ff", "on-surface": "#131b2e", "outline": "#747686", "primary-fixed-dim": "#b7c4ff", "on-tertiary-container": "#76eab6", "surface-container": "#eaedff", "surface": "#faf8ff", "on-secondary-container": "#57657a", "on-error": "#ffffff", "tertiary-fixed-dim": "#68dba9", "surface-dim": "#d2d9f4", "on-tertiary-fixed-variant": "#005137", "inverse-primary": "#b7c4ff", "primary-container": "#1d4ed8", "error": "#ba1a1a", "secondary-fixed": "#d5e3fc", "on-error-container": "#93000a", "error-container": "#ffdad6", "tertiary-fixed": "#85f8c4", "on-primary-fixed": "#001551", "inverse-surface": "#283044", "tertiary": "#004f35", "surface-tint": "#2151da", "surface-container-low": "#f2f3ff", "secondary": "#515f74", "on-secondary-fixed-variant": "#3a485b", "primary": "#0037b0", "background": "#faf8ff", "surface-container-lowest": "#ffffff", "on-tertiary-fixed": "#002114", "secondary-container": "#d5e3fc", "tertiary-container": "#006948", "surface-variant": "#dae2fd", "on-tertiary": "#ffffff", "surface-container-highest": "#dae2fd", "on-surface-variant": "#434655", "on-primary-fixed-variant": "#0039b5", "on-secondary": "#ffffff", "surface-bright": "#faf8ff", "on-primary-container": "#cad3ff", "on-secondary-fixed": "#0d1c2e", "on-background": "#131b2e" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "space-lg": "1.5rem", "space-xl": "2.5rem", "gutter-mobile": "1rem", "space-sm": "0.5rem", "gutter": "1.5rem", "margin-mobile": "1rem", "margin": "2rem", "space-xs": "0.25rem", "space-md": "1rem" }, "fontFamily": { "headline-md": ["Plus Jakarta Sans"], "display-lg-mobile": ["Plus Jakarta Sans"], "label-mono": ["JetBrains Mono"], "headline-lg": ["Plus Jakarta Sans"], "body-sm": ["DM Sans"], "label-mono-sm": ["JetBrains Mono"], "body-lg": ["DM Sans"], "display-lg": ["Plus Jakarta Sans"], "headline-lg-mobile": ["Plus Jakarta Sans"], "body-md": ["DM Sans"], "headline-sm": ["Plus Jakarta Sans"], "body-md-medium": ["DM Sans"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "-0.015em", "fontWeight": "600" }], "display-lg-mobile": ["30px", { "lineHeight": "36px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-mono": ["13px", { "lineHeight": "18px", "letterSpacing": "0.02em", "fontWeight": "500" }], "headline-lg": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-sm": ["13px", { "lineHeight": "20px", "letterSpacing": "0.005em", "fontWeight": "400" }], "label-mono-sm": ["11px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "500" }], "body-lg": ["16px", { "lineHeight": "26px", "letterSpacing": "0em", "fontWeight": "400" }], "display-lg": ["40px", { "lineHeight": "48px", "letterSpacing": "-0.025em", "fontWeight": "700" }], "headline-lg-mobile": ["24px", { "lineHeight": "32px", "letterSpacing": "-0.015em", "fontWeight": "700" }], "body-md": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "body-md-medium": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "500" }] } } } };</script><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-[884px]" data-stitch-vh="min-h-[884px]===min-h-screen">
<!-- Minimal Contextual Top Bar -->
<header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
<div class="h-16 px-gutter-mobile flex items-center justify-between">
<button aria-label="Go back" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors" onclick="history.back()">
<span class="material-symbols-outlined text-[20px]">arrow_back</span>
</button>
<h1 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">Maklumat Kursus</h1>
<button aria-label="Bookmark Course" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
<span class="material-symbols-outlined text-[20px]">bookmark</span>
</button>
</div>
</header>
<main class="flex-1 w-full bg-surface pt-20 pb-28 px-gutter-mobile flex flex-col space-y-5 select-none">
<!-- Clean Compact Hero -->
<section class="flex flex-col gap-2.5 pt-1">
<div class="flex items-center justify-between">
<span class="px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary text-[11px] font-semibold">
        AI &amp; Python
      </span>
<div class="flex items-center gap-1 text-[13px] font-semibold text-on-surface">
<span class="material-symbols-outlined text-[15px] text-amber-500" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span>5.0</span>
<span class="text-on-surface-variant font-normal">(2)</span>
</div>
</div>
<h2 class="font-headline-md text-headline-md text-on-surface font-bold leading-snug tracking-tight">
      Kecerdasan Buatan Generatif &amp; Python
    </h2>
<div class="flex items-center gap-2">
<img alt="Dr. Farhan Hakim" class="w-6 h-6 rounded-full object-cover shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1pz_W97yC7RSvR3KpFXjDWfJwENB01PhtzVkNcoHrtS_3wIMmC2QIY84G_SugZiSAX9FqBqyhE8YVgHwNcNt_OK6-clTi9qoRcmrB-bpIZlItsIHa7WiIpq1UMRthiHHZ8vl3IzWLEliGf9J9UVj4TmY5_Q0dCQCgU_VfpZ5ZB1-pfO9BTJYcPK1jt9Uyc--IZkLHBqdBnEzN3F70B1ydenaP6K79EwxopisPKA">
<span class="font-body-sm text-body-sm text-on-surface-variant">Dr. Farhan Hakim · 6 Jam</span>
</div>
</section>
<!-- Clean 4-Tab Bar with Mid-Swipe Indicator -->
<div class="relative p-1 bg-surface-container-low rounded-xl sticky top-16 z-30">
<div class="grid grid-cols-4 relative items-center text-center">
<!-- Mid-Swipe Pill Indicator -->
<div class="absolute top-0 bottom-0 left-[28%] w-1/4 rounded-lg bg-surface-container-lowest shadow-sm pointer-events-none"></div>
<button class="relative z-10 py-2 rounded-lg text-secondary font-body-sm font-medium text-center" type="button">Tentang</button>
<button class="relative z-10 py-2 rounded-lg text-primary font-body-sm font-semibold text-center" type="button">Hasil</button>
<button class="relative z-10 py-2 rounded-lg text-primary font-body-sm font-semibold text-center" type="button">Modul</button>
<button class="relative z-10 py-2 rounded-lg text-secondary font-body-sm font-medium text-center" type="button">Ulasan</button>
</div>
</div>
<!-- Horizontal Pager Viewport (Mid-Swipe) -->
<div class="w-full overflow-hidden relative rounded-2xl" id="pager-viewport">
<div class="flex flex-row w-[200%]" style="transform: translateX(-24%);">
<!-- PANE 1: ABOUT (Sliding left) -->
<div class="w-1/2 pr-2 shrink-0 opacity-75 pointer-events-none space-y-3">
<div class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-2">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Apa yang akan dipelajari</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
            Kuasai asas automasi pintar dan pemprograman Python moden.
          </p>
<div class="space-y-1.5 pt-1">
<div class="flex items-center gap-2 text-body-sm text-on-surface">
<span class="material-symbols-outlined text-[16px] text-tertiary">check_circle</span>
<span class="truncate">Automasi skrip Python</span>
</div>
<div class="flex items-center gap-2 text-body-sm text-on-surface">
<span class="material-symbols-outlined text-[16px] text-tertiary">check_circle</span>
<span class="truncate">Prompt engineering berstruktur</span>
</div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center justify-around text-center">
<div class="flex flex-col">
<span class="font-headline-sm text-headline-sm font-bold text-on-surface">6 Jam</span>
<span class="text-[12px] text-on-surface-variant">Tempoh</span>
</div>
<div class="h-8 w-px bg-surface-container-low"></div>
<div class="flex flex-col">
<span class="font-headline-sm text-headline-sm font-bold text-on-surface">11</span>
<span class="text-[12px] text-on-surface-variant">Pelajaran</span>
</div>
</div>
</div>
<!-- Subtle Swipe Divider -->
<div class="w-0 relative -ml-px flex items-center justify-center z-20">
<div class="w-0.5 h-48 bg-primary-fixed-dim opacity-70 rounded-full"></div>
</div>
<!-- PANE 2: MODULES (Sliding in) -->
<div class="w-1/2 pl-2 shrink-0 space-y-3">
<div class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-2.5">
<div class="flex items-center justify-between">
<div class="flex items-center gap-2.5">
<span class="w-7 h-7 rounded-full bg-surface-container-low text-primary flex items-center justify-center text-[12px] font-bold">1</span>
<h3 class="font-body-md-medium text-body-sm font-semibold text-on-surface">Asas Python &amp; Gelung</h3>
</div>
<span class="text-[12px] text-on-surface-variant">90m</span>
</div>
<div class="space-y-1.5">
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<span class="font-body-sm text-body-sm text-on-surface truncate">1.1 Pengenalan Sintaks Python</span>
<span class="text-[12px] text-on-surface-variant">15m</span>
</div>
<div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
<span class="font-body-sm text-body-sm text-on-surface truncate">1.2 Struktur Kawalan If-Else</span>
<span class="text-[12px] text-on-surface-variant">20m</span>
</div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center justify-between">
<div class="flex items-center gap-2.5">
<span class="w-7 h-7 rounded-full bg-surface-container-low text-primary flex items-center justify-center text-[12px] font-bold">2</span>
<span class="font-body-sm font-semibold text-on-surface">Kejuruteraan Prompt &amp; AI</span>
</div>
<span class="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
</div>
</div>
</div>
</div>
</main>
<!-- Clean Sticky Bottom Bar -->
<div class="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md px-gutter-mobile py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
<div class="max-w-md mx-auto flex items-center justify-between gap-4">
<div class="flex flex-col">
<span class="text-[11px] text-on-surface-variant font-medium">Yuran kursus</span>
<div class="flex items-baseline gap-1.5">
<span class="font-headline-sm text-headline-sm font-bold text-tertiary">Percuma</span>
<span class="text-[12px] text-outline line-through">RM 249</span>
</div>
</div>
<button class="flex-1 h-12 px-5 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-md-medium text-body-sm font-semibold flex items-center justify-center gap-1.5" type="button">
<span>Daftar Kursus</span>
<span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</div>
</div>
</body></html>

<!-- Course Detail - Reviews -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_stack" name="shell-type"><title>Course Detail - Reviews</title><link href="https://fonts.googleapis.com" rel="preconnect"><link crossorigin href="https://fonts.gstatic.com" rel="preconnect"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&amp;family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&amp;family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><style>@layer base{html,body{width:100%;margin:0;padding:0;background-color:#faf8ff;}.pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}.pt-safe{padding-top:env(safe-area-inset-top,0px);}.pr-safe{padding-right:env(safe-area-inset-right,0px);}.pl-safe{padding-left:env(safe-area-inset-left,0px);}}::-webkit-scrollbar{display:none;}</style><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: "class", theme: { extend: { "colors": { "inverse-on-surface": "#eef0ff", "surface-container-high": "#e2e7ff", "on-primary": "#ffffff", "outline-variant": "#c4c5d7", "secondary-fixed-dim": "#b9c7df", "primary-fixed": "#dce1ff", "on-surface": "#131b2e", "outline": "#747686", "primary-fixed-dim": "#b7c4ff", "on-tertiary-container": "#76eab6", "surface-container": "#eaedff", "surface": "#faf8ff", "on-secondary-container": "#57657a", "on-error": "#ffffff", "tertiary-fixed-dim": "#68dba9", "surface-dim": "#d2d9f4", "on-tertiary-fixed-variant": "#005137", "inverse-primary": "#b7c4ff", "primary-container": "#1d4ed8", "error": "#ba1a1a", "secondary-fixed": "#d5e3fc", "on-error-container": "#93000a", "error-container": "#ffdad6", "tertiary-fixed": "#85f8c4", "on-primary-fixed": "#001551", "inverse-surface": "#283044", "tertiary": "#004f35", "surface-tint": "#2151da", "surface-container-low": "#f2f3ff", "secondary": "#515f74", "on-secondary-fixed-variant": "#3a485b", "primary": "#0037b0", "background": "#faf8ff", "surface-container-lowest": "#ffffff", "on-tertiary-fixed": "#002114", "secondary-container": "#d5e3fc", "tertiary-container": "#006948", "surface-variant": "#dae2fd", "on-tertiary": "#ffffff", "surface-container-highest": "#dae2fd", "on-surface-variant": "#434655", "on-primary-fixed-variant": "#0039b5", "on-secondary": "#ffffff", "surface-bright": "#faf8ff", "on-primary-container": "#cad3ff", "on-secondary-fixed": "#0d1c2e", "on-background": "#131b2e" }, "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" }, "spacing": { "space-lg": "1.5rem", "space-xl": "2.5rem", "gutter-mobile": "1rem", "space-sm": "0.5rem", "gutter": "1.5rem", "margin-mobile": "1rem", "margin": "2rem", "space-xs": "0.25rem", "space-md": "1rem" }, "fontFamily": { "headline-md": ["Plus Jakarta Sans"], "display-lg-mobile": ["Plus Jakarta Sans"], "label-mono": ["JetBrains Mono"], "headline-lg": ["Plus Jakarta Sans"], "body-sm": ["DM Sans"], "label-mono-sm": ["JetBrains Mono"], "body-lg": ["DM Sans"], "display-lg": ["Plus Jakarta Sans"], "headline-lg-mobile": ["Plus Jakarta Sans"], "body-md": ["DM Sans"], "headline-sm": ["Plus Jakarta Sans"], "body-md-medium": ["DM Sans"] }, "fontSize": { "headline-md": ["22px", { "lineHeight": "28px", "letterSpacing": "-0.015em", "fontWeight": "600" }], "display-lg-mobile": ["30px", { "lineHeight": "36px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "label-mono": ["13px", { "lineHeight": "18px", "letterSpacing": "0.02em", "fontWeight": "500" }], "headline-lg": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700" }], "body-sm": ["13px", { "lineHeight": "20px", "letterSpacing": "0.005em", "fontWeight": "400" }], "label-mono-sm": ["11px", { "lineHeight": "16px", "letterSpacing": "0.04em", "fontWeight": "500" }], "body-lg": ["16px", { "lineHeight": "26px", "letterSpacing": "0em", "fontWeight": "400" }], "display-lg": ["40px", { "lineHeight": "48px", "letterSpacing": "-0.025em", "fontWeight": "700" }], "headline-lg-mobile": ["24px", { "lineHeight": "32px", "letterSpacing": "-0.015em", "fontWeight": "700" }], "body-md": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "400" }], "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "-0.01em", "fontWeight": "600" }], "body-md-medium": ["15px", { "lineHeight": "24px", "letterSpacing": "0em", "fontWeight": "500" }] } } } };</script><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-[884px]" data-stitch-vh="min-h-[884px]===min-h-screen">
<!-- Minimal Contextual Top Bar -->
<header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
<div class="h-16 px-gutter-mobile flex items-center justify-between">
<button aria-label="Go back" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors" onclick="history.back()">
<span class="material-symbols-outlined text-[20px]">arrow_back</span>
</button>
<h1 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">Maklumat Kursus</h1>
<button aria-label="Bookmark Course" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
<span class="material-symbols-outlined text-[20px]">bookmark</span>
</button>
</div>
</header>
<main class="flex-1 w-full bg-surface pt-20 pb-28 px-gutter-mobile flex flex-col space-y-5">
<!-- Clean Compact Hero -->
<section class="flex flex-col gap-2.5 pt-1">
<div class="flex items-center justify-between">
<span class="px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary text-[11px] font-semibold">
        AI &amp; Python
      </span>
<div class="flex items-center gap-1 text-[13px] font-semibold text-on-surface">
<span class="material-symbols-outlined text-[15px] text-amber-500" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span>5.0</span>
<span class="text-on-surface-variant font-normal">(2)</span>
</div>
</div>
<h2 class="font-headline-md text-headline-md text-on-surface font-bold leading-snug tracking-tight">
      Kecerdasan Buatan Generatif &amp; Python
    </h2>
<div class="flex items-center gap-2">
<img alt="Dr. Farhan Hakim" class="w-6 h-6 rounded-full object-cover shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1pz_W97yC7RSvR3KpFXjDWfJwENB01PhtzVkNcoHrtS_3wIMmC2QIY84G_SugZiSAX9FqBqyhE8YVgHwNcNt_OK6-clTi9qoRcmrB-bpIZlItsIHa7WiIpq1UMRthiHHZ8vl3IzWLEliGf9J9UVj4TmY5_Q0dCQCgU_VfpZ5ZB1-pfO9BTJYcPK1jt9Uyc--IZkLHBqdBnEzN3F70B1ydenaP6K79EwxopisPKA">
<span class="font-body-sm text-body-sm text-on-surface-variant">Dr. Farhan Hakim · 6 Jam</span>
</div>
</section>
<!-- Clean 4-Tab Bar -->
<nav aria-label="Course Sections" class="flex items-center gap-1 p-1 bg-surface-container-low rounded-xl sticky top-16 z-30">
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Tentang
    </button>
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Hasil
    </button>
<button aria-selected="false" class="flex-1 py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all" type="button">
      Modul
    </button>
<button aria-selected="true" class="flex-1 py-2 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm text-center transition-all" type="button">
      Ulasan
    </button>
</nav>
<!-- Tab Content: Reviews -->
<div class="flex flex-col gap-5">
<!-- Rating Summary Card -->
<section class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] grid grid-cols-12 gap-4 items-center">
<div class="col-span-5 flex flex-col items-center justify-center text-center p-3 bg-surface-container-low rounded-xl">
<span class="text-[36px] leading-none font-headline-lg font-bold text-on-surface">5.0</span>
<div class="flex items-center gap-0.5 mt-1.5 text-amber-500">
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
</div>
<span class="text-[12px] text-on-surface-variant mt-1">2 ulasan</span>
</div>
<div class="col-span-7 flex flex-col gap-1.5">
<div class="flex items-center gap-2 text-[12px]">
<span class="text-on-surface-variant w-3">5</span>
<div class="flex-1 h-1.5 bg-surface-container-low rounded-full overflow-hidden"><div class="h-full bg-primary-container rounded-full w-full"></div></div>
<span class="text-on-surface font-semibold w-3">2</span>
</div>
<div class="flex items-center gap-2 text-[12px]">
<span class="text-on-surface-variant w-3">4</span>
<div class="flex-1 h-1.5 bg-surface-container-low rounded-full overflow-hidden"></div>
<span class="text-outline w-3">0</span>
</div>
<div class="flex items-center gap-2 text-[12px]">
<span class="text-on-surface-variant w-3">3</span>
<div class="flex-1 h-1.5 bg-surface-container-low rounded-full overflow-hidden"></div>
<span class="text-outline w-3">0</span>
</div>
<div class="flex items-center gap-2 text-[12px]">
<span class="text-on-surface-variant w-3">2</span>
<div class="flex-1 h-1.5 bg-surface-container-low rounded-full overflow-hidden"></div>
<span class="text-outline w-3">0</span>
</div>
<div class="flex items-center gap-2 text-[12px]">
<span class="text-on-surface-variant w-3">1</span>
<div class="flex-1 h-1.5 bg-surface-container-low rounded-full overflow-hidden"></div>
<span class="text-outline w-3">0</span>
</div>
</div>
</section>
<!-- Student Reviews -->
<section class="flex flex-col gap-3">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Ulasan Pelajar</h3>
<!-- Review 1 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-2.5">
<div class="flex items-center justify-between">
<div class="flex items-center gap-2.5">
<div class="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary font-bold text-[13px]">SA</div>
<div class="flex flex-col">
<span class="font-body-sm font-semibold text-on-surface">Syafiq Azman</span>
<span class="text-[12px] text-on-surface-variant">16 Nov 2026</span>
</div>
</div>
<div class="flex items-center gap-0.5 text-amber-500">
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
</div>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Great hands-on Python loop runner and practical workplace examples.
        </p>
</article>
<!-- Review 2 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-2.5">
<div class="flex items-center justify-between">
<div class="flex items-center gap-2.5">
<div class="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary font-bold text-[13px]">ML</div>
<div class="flex flex-col">
<span class="font-body-sm font-semibold text-on-surface">Mei Ling Tan</span>
<span class="text-[12px] text-on-surface-variant">10 Nov 2026</span>
</div>
</div>
<div class="flex items-center gap-0.5 text-amber-500">
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
<span class="material-symbols-outlined text-[15px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span>
</div>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Clear, structured, and easy to follow even as a beginner.
        </p>
</article>
</section>
</div>
</main>
<!-- Clean Sticky Bottom Bar -->
<div class="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md px-gutter-mobile py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
<div class="max-w-md mx-auto flex items-center justify-between gap-4">
<div class="flex flex-col">
<span class="text-[11px] text-on-surface-variant font-medium">Yuran kursus</span>
<div class="flex items-baseline gap-1.5">
<span class="font-headline-sm text-headline-sm font-bold text-tertiary">Percuma</span>
<span class="text-[12px] text-outline line-through">RM 249</span>
</div>
</div>
<button class="flex-1 h-12 px-5 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-md-medium text-body-sm font-semibold flex items-center justify-center gap-1.5" type="button">
<span>Daftar Kursus</span>
<span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</div>
</div>
</body></html>

so this the course action
/////////////////////////////////////

<!-- CoPED PULSE - Pathway Detail -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>CoPED PULSE - Pathway Detail</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'tertiary': '#004f35',
            'tertiary-container': '#006948'
          },
          fontFamily: {
            'headline-md': ['Plus Jakarta Sans'],
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-md-medium': ['DM Sans'],
            'body-sm': ['DM Sans']
          },
          fontSize: {
            'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }],
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-md-medium': ['15px', { lineHeight: '24px', fontWeight: '500' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="e6d4608cdb9ee0c4===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Contextual Top Bar -->
  <header class="fixed top-0 w-full z-50 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
    <div class="h-16 px-4 flex items-center justify-between">
      <button aria-label="Back to Pathways" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors" onclick="history.back()">
        <span class="material-symbols-outlined text-[20px]">arrow_back</span>
      </button>
      <h1 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">Laluan Kerjaya</h1>
      <button type="button" class="px-3 h-9 rounded-full bg-surface-container-low text-primary font-body-sm font-semibold hover:bg-surface-container transition-colors">
        Tukar matlamat
      </button>
    </div>
  </header>

  <main class="flex-1 w-full bg-surface pt-20 pb-10 px-4 flex flex-col gap-6 max-w-md mx-auto">
    <!-- Role Hero Card -->
    <section class="rounded-2xl bg-primary-container text-on-primary p-5 shadow-[0_4px_16px_rgba(29,78,216,0.18)] flex flex-col gap-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex flex-col gap-1">
          <span class="text-[12px] text-on-primary/80 font-medium">Laluan Kerjaya Aktif</span>
          <h2 class="font-headline-md text-headline-md font-bold tracking-tight">AI &amp; Data Specialist</h2>
        </div>
        <div class="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[22px]">auto_awesome</span>
        </div>
      </div>

```
  <p class="font-body-sm text-body-sm text-on-primary/90 leading-relaxed">
    Bina kemahiran automasi Python, AI generatif, dan analitik data untuk kerjaya moden.
  </p>

  <!-- Progress -->
  <div class="flex flex-col gap-2 pt-1">
    <div class="flex items-center justify-between text-[13px] font-medium">
      <span>Kemajuan laluan</span>
      <span class="tabular-nums">1 / 3 kursus selesai</span>
    </div>
    <div class="w-full h-2 rounded-full bg-white/20 overflow-hidden">
      <div class="w-1/3 h-full rounded-full bg-white"></div>
    </div>
  </div>
</section>

<!-- Recommended First Course -->
<section class="flex flex-col gap-3">
  <h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Kursus Disyorkan</h3>
  <article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex flex-col gap-3.5">
    <div class="flex items-center justify-between">
      <span class="px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary text-[11px] font-semibold">Langkah 1</span>
      <span class="text-[12px] text-tertiary font-semibold">Percuma</span>
    </div>
    <div class="flex flex-col gap-1">
      <h4 class="font-headline-sm text-headline-sm text-on-surface font-bold leading-snug">
        Kecerdasan Buatan Generatif &amp; Python
      </h4>
      <p class="font-body-sm text-body-sm text-on-surface-variant">
        Dr. Farhan Hakim · 3 Modul · 6 Jam
      </p>
    </div>
    <button type="button" class="w-full h-11 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-sm font-semibold flex items-center justify-center gap-1.5">
      <span>Mula Kursus</span>
      <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
    </button>
  </article>
</section>

<!-- Suggested Courses in Pathway -->
<section class="flex flex-col gap-3">
  <h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Kursus Seterusnya</h3>
  <div class="flex flex-col gap-3">
    <!-- Course 2 -->
    <article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]">terminal</span>
        </div>
        <div class="flex flex-col min-w-0 gap-0.5">
          <h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">Automasi Data dengan Python</h4>
          <p class="font-body-sm text-body-sm text-on-surface-variant truncate">4 Modul · 12 Jam · Percuma</p>
        </div>
      </div>
      <span class="material-symbols-outlined text-outline text-[20px] shrink-0">chevron_right</span>
    </article>

    <!-- Course 3 -->
    <article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-surface-container-low text-secondary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]">bar_chart</span>
        </div>
        <div class="flex flex-col min-w-0 gap-0.5">
          <h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">Analitik Data &amp; Power BI</h4>
          <p class="font-body-sm text-body-sm text-on-surface-variant truncate">3 Modul · 8 Jam · RM 120</p>
        </div>
      </div>
      <span class="material-symbols-outlined text-outline text-[20px] shrink-0">chevron_right</span>
    </article>
  </div>
</section>
```

  </main>

</body></html>

<!-- CoPED PULSE - Pathways (Standardised) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_tab" name="shell-type"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: 'class', theme: { extend: { colors: { 'primary-container': '#1d4ed8', 'primary': '#0037b0', 'surface-container-highest': '#dae2fd', 'surface-container-high': '#e2e7ff', 'secondary': '#515f74', 'surface-container-low': '#f2f3ff', 'error': '#ba1a1a', 'inverse-surface': '#283044', 'surface': '#faf8ff', 'outline': '#747686', 'outline-variant': '#c4c5d7', 'on-error-container': '#93000a', 'tertiary-container': '#006948', 'surface-container': '#eaedff', 'on-surface-variant': '#434655', 'on-secondary-fixed': '#0d1c2e', 'on-primary': '#ffffff', 'surface-container-lowest': '#ffffff', 'tertiary-fixed-dim': '#68dba9', 'error-container': '#ffdad6', 'on-tertiary-fixed-variant': '#005137', 'on-error': '#ffffff', 'secondary-fixed': '#d5e3fc', 'inverse-on-surface': '#eef0ff', 'on-secondary-container': '#57657a', 'on-secondary': '#ffffff', 'on-secondary-fixed-variant': '#3a485b', 'on-tertiary': '#ffffff', 'surface-dim': '#d2d9f4', 'on-primary-container': '#cad3ff', 'on-primary-fixed': '#001551', 'secondary-container': '#d5e3fc', 'surface-variant': '#dae2fd', 'on-primary-fixed-variant': '#0039b5', 'inverse-primary': '#b7c4ff', 'on-surface': '#131b2e', 'on-tertiary-fixed': '#002114', 'background': '#faf8ff', 'on-tertiary-container': '#76eab6', 'primary-fixed-dim': '#b7c4ff', 'on-background': '#131b2e', 'primary-fixed': '#dce1ff', 'surface-tint': '#2151da', 'tertiary-fixed': '#85f8c4', 'secondary-fixed-dim': '#b9c7df', 'surface-bright': '#faf8ff', 'tertiary': '#004f35' }, borderRadius: { 'DEFAULT': '0.25rem', 'lg': '0.5rem', 'xl': '0.75rem', 'full': '9999px' }, spacing: { 'margin-mobile': '1rem', 'gutter': '1.5rem', 'space-lg': '1.5rem', 'margin': '2rem', 'space-xs': '0.25rem', 'gutter-mobile': '1rem', 'space-md': '1rem', 'space-xl': '2.5rem', 'space-sm': '0.5rem' }, fontFamily: { 'headline-md': ['Plus Jakarta Sans'], 'label-mono': ['JetBrains Mono'], 'body-md-medium': ['DM Sans'], 'label-mono-sm': ['JetBrains Mono'], 'body-lg': ['DM Sans'], 'headline-lg-mobile': ['Plus Jakarta Sans'], 'body-sm': ['DM Sans'], 'display-lg-mobile': ['Plus Jakarta Sans'], 'headline-lg': ['Plus Jakarta Sans'], 'headline-sm': ['Plus Jakarta Sans'], 'display-lg': ['Plus Jakarta Sans'], 'body-md': ['DM Sans'] }, fontSize: { 'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }], 'label-mono': ['13px', { lineHeight: '18px', letterSpacing: '0.02em', fontWeight: '500' }], 'body-md-medium': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '500' }], 'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }], 'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0em', fontWeight: '400' }], 'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }], 'body-sm': ['13px', { lineHeight: '20px', letterSpacing: '0.005em', fontWeight: '400' }], 'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }], 'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.025em', fontWeight: '700' }], 'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '400' }] } } } };</script><style>@layer base { html, body { width: 100vw; margin: 0; padding: 0; } body { overscroll-behavior: none; } .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); } .pt-safe { padding-top: env(safe-area-inset-top, 0px); } main > :first-child { margin-top: 0 !important; } main > :last-child { margin-bottom: 0 !important; } } ::-webkit-scrollbar { display: none; }</style><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased selection:bg-primary/10 selection:text-primary" data-stitch-vh="min-h-[884px]===min-h-screen"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-gutter-mobile flex items-center justify-between"><div class="flex flex-col justify-center select-none"><div class="flex items-center gap-space-xs"><span class="font-headline-sm text-headline-sm text-primary tracking-tight font-bold">CoPED</span><span class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">PULSE</span><span class="w-1.5 h-1.5 rounded-full bg-primary-container ml-0.5"></span></div><span class="font-label-mono-sm text-label-mono-sm text-on-surface-variant truncate max-w-[210px]">Universiti Utara Malaysia · Lifelong Learning</span></div><div class="flex items-center gap-space-xs"><button aria-label="Notifications" class="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors"><span class="material-symbols-outlined text-[22px]">notifications</span></button><img alt="Ahmad Abbas" class="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-outline-variant/40" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ"></div></div></header><main class="flex-1 w-full bg-surface pt-20 pb-24 px-gutter-mobile flex flex-col"><div class="flex flex-col w-full pb-8 space-y-6">
<!-- Minimalist Header -->
<div class="flex flex-col gap-1">
<h1 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface tracking-tight font-bold">
      Laluan Kerjaya
    </h1>
<p class="font-body-sm text-body-sm text-on-surface-variant">
      Pilih bidang untuk panduan kursus tersusun.
    </p>
</div>
<!-- Clean Filter Pills -->
<div class="w-full overflow-x-auto pb-1 -mx-gutter-mobile px-gutter-mobile select-none">
<div class="flex items-center gap-2 whitespace-nowrap" id="domain-filters" role="tablist">
<button aria-selected="true" class="filter-pill h-9 px-4 rounded-full bg-primary-container text-on-primary font-body-sm font-medium transition-colors" data-filter="all" role="tab">
        Semua
      </button>
<button aria-selected="false" class="filter-pill h-9 px-4 rounded-full bg-surface-container-lowest text-secondary hover:text-on-surface font-body-sm font-medium transition-colors" data-filter="ai" role="tab">
        Teknologi &amp; AI
      </button>
<button aria-selected="false" class="filter-pill h-9 px-4 rounded-full bg-surface-container-lowest text-secondary hover:text-on-surface font-body-sm font-medium transition-colors" data-filter="biz" role="tab">
        Perniagaan
      </button>
<button aria-selected="false" class="filter-pill h-9 px-4 rounded-full bg-surface-container-lowest text-secondary hover:text-on-surface font-body-sm font-medium transition-colors" data-filter="kssm" role="tab">
        KSSM
      </button>
</div>
</div>
<!-- Minimal Spotlight Card -->
<section class="w-full">
<div class="bg-surface-container-low rounded-2xl p-5 flex flex-col gap-3.5">
<span class="self-start px-2.5 py-0.5 rounded-full bg-surface-container-lowest text-primary text-[11px] font-semibold">
        Cadangan Utama
      </span>
<div class="flex flex-col gap-1">
<h2 class="font-headline-md text-headline-md text-on-surface font-bold tracking-tight">
          Jurutera Prompt &amp; AI Organisasi
        </h2>
<p class="font-body-sm text-body-sm text-on-surface-variant">
          3 Kursus · 24 Jam · Sijil UUM
        </p>
</div>
<button class="w-full h-11 rounded-xl bg-primary-container text-on-primary font-body-md-medium text-body-sm flex items-center justify-center gap-1.5 hover:bg-primary active:scale-[0.99] transition-all" type="button">
<span>Mulakan Laluan</span>
<span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</div>
</section>
<!-- Clean Pathway Cards -->
<section class="flex flex-col gap-3 w-full">
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">
      Pilih Minat Anda
    </h3>
<div class="flex flex-col gap-3" id="pathways-list">
<!-- Card 1: Teknologi (Cobalt) -->
<article class="pathway-card w-full bg-blue-50/55 border border-blue-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 hover:shadow-md transition-all cursor-pointer select-none" data-category="ai">
<div class="flex flex-col gap-1 min-w-0">
<span class="self-start px-2 py-0.5 rounded-full bg-blue-100/90 text-blue-700 text-[10px] font-semibold">Teknologi</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Penganalisis Data &amp; Automasi
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant">
            2 Kursus · 14 Jam
          </p>
</div>
<span class="material-symbols-outlined text-blue-500 text-[20px] shrink-0">chevron_right</span>
</article>
<!-- Card 2: Keselamatan / Sains Data (Teal) -->
<article class="pathway-card w-full bg-teal-50/60 border border-teal-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 hover:shadow-md transition-all cursor-pointer select-none" data-category="ai">
<div class="flex flex-col gap-1 min-w-0">
<span class="self-start px-2 py-0.5 rounded-full bg-teal-100/90 text-teal-800 text-[10px] font-semibold">Keselamatan</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Keselamatan Siber Maritim
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant">
            4 Kursus · 30 Jam
          </p>
</div>
<span class="material-symbols-outlined text-teal-600 text-[20px] shrink-0">chevron_right</span>
</article>
<!-- Card 3: Pengurusan (Amber) -->
<article class="pathway-card w-full bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 hover:shadow-md transition-all cursor-pointer select-none" data-category="biz">
<div class="flex flex-col gap-1 min-w-0">
<span class="self-start px-2 py-0.5 rounded-full bg-amber-100/90 text-amber-800 text-[10px] font-semibold">Pengurusan</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Penyelaras Projek Tangkas (CAPM)
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant">
            3 Kursus · 20 Jam
          </p>
</div>
<span class="material-symbols-outlined text-amber-600 text-[20px] shrink-0">chevron_right</span>
</article>
<!-- Card 4: Akademik KSSM (Emerald) -->
<article class="pathway-card w-full bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 hover:shadow-md transition-all cursor-pointer select-none" data-category="kssm">
<div class="flex flex-col gap-1 min-w-0">
<span class="self-start px-2 py-0.5 rounded-full bg-emerald-100/90 text-emerald-800 text-[10px] font-semibold">Matematik KSSM</span>
<h4 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold truncate">
            Kecemerlangan Matematik SPM
          </h4>
<p class="font-body-sm text-body-sm text-on-surface-variant">
            3 Kursus · 18 Jam
          </p>
</div>
<span class="material-symbols-outlined text-emerald-600 text-[20px] shrink-0">chevron_right</span>
</article>
</div>
</section>
<script>
    (function() {
      const filterButtons = document.querySelectorAll('.filter-pill');
      const cards = document.querySelectorAll('.pathway-card');

```
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterButtons.forEach(b => {
        b.setAttribute('aria-selected', 'false');
        b.className = 'filter-pill h-9 px-4 rounded-full bg-surface-container-lowest text-secondary hover:text-on-surface font-body-sm font-medium transition-colors';
      });

      btn.setAttribute('aria-selected', 'true');
      btn.className = 'filter-pill h-9 px-4 rounded-full bg-primary-container text-on-primary font-body-sm font-medium transition-colors';

      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        card.style.display = (filter === 'all' || category === filter) ? 'flex' : 'none';
      });
    });
  });
})();
```

  </script>
</div></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]" data-active-classes="bg-surface-container-high text-primary font-body-md-medium"><div class="flex justify-around items-center h-16 px-space-xs"><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="catalog" href="#"><span class="material-symbols-outlined text-[22px]">explore</span><span class="font-label-mono-sm text-label-mono-sm">Catalog</span></a><a aria-current="page" class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl transition-all gap-0.5 bg-surface-container-high text-primary font-body-md-medium" data-path="pathways" href="#"><span class="material-symbols-outlined text-[22px]">school</span><span class="font-label-mono-sm text-label-mono-sm">Pathways</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="my-courses" href="#"><span class="material-symbols-outlined text-[22px]">menu_book</span><span class="font-label-mono-sm text-label-mono-sm">Courses</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="search" href="#"><span class="material-symbols-outlined text-[22px]">search</span><span class="font-label-mono-sm text-label-mono-sm">Search</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="profile" href="#"><span class="material-symbols-outlined text-[22px]">person</span><span class="font-label-mono-sm text-label-mono-sm">Profile</span></a></div></nav></body></html>

<!-- Course Detail - Enrollment Confirmation Modal -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>Course Detail - Enrollment Confirmation Modal</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'tertiary': '#004f35',
            'inverse-surface': '#283044'
          },
          fontFamily: {
            'headline-md': ['Plus Jakarta Sans'],
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-md-medium': ['DM Sans'],
            'body-sm': ['DM Sans']
          },
          fontSize: {
            'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }],
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-md-medium': ['15px', { lineHeight: '24px', fontWeight: '500' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="0ba675801a780929===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
    }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
    }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased relative overflow-hidden" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Background Course Detail (Dimmed Context) -->
  <div class="flex-1 flex flex-col opacity-40 pointer-events-none select-none">
    <header class="w-full h-16 px-4 flex items-center justify-between bg-surface">
      <div class="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center">
        <span class="material-symbols-outlined text-[20px]">arrow_back</span>
      </div>
      <span class="font-headline-sm text-headline-sm font-bold">Course Detail</span>
      <div class="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center">
        <span class="material-symbols-outlined text-[20px]">bookmark</span>
      </div>
    </header>
    <main class="px-4 pt-2 flex flex-col gap-4">
      <span class="self-start px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary text-[11px] font-semibold">Sains Data</span>
      <h2 class="font-headline-md text-headline-md font-bold">Analitik Data &amp; Power BI</h2>
      <p class="font-body-sm text-body-sm text-on-surface-variant">Prof. Madya Dr. Azman · 3 Modul · 8 Jam</p>
      <div class="bg-surface-container-lowest rounded-2xl p-4 h-36"></div>
    </main>
  </div>

  <!-- Scrim Backdrop -->

  <div class="fixed inset-0 bg-inverse-surface/45 z-40"></div>

  <!-- Enrollment Confirmation Bottom Sheet -->

  <section aria-modal="true" role="dialog" class="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest rounded-t-3xl px-5 pt-3 pb-6 pb-safe shadow-[0_-8px_32px_rgba(15,23,42,0.16)] max-w-md mx-auto flex flex-col gap-5">
    <!-- Sheet Handle -->
    <div class="w-10 h-1 rounded-full bg-outline/30 mx-auto"></div>

```
<!-- Header -->
<div class="flex items-start justify-between gap-3">
  <div class="flex flex-col gap-1">
    <h1 class="font-headline-sm text-headline-sm text-on-surface font-bold">Sahkan Pendaftaran</h1>
    <p class="font-body-sm text-body-sm text-on-surface-variant">Analitik Data &amp; Power BI</p>
  </div>
  <button aria-label="Tutup" type="button" class="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-secondary">
    <span class="material-symbols-outlined text-[20px]">close</span>
  </button>
</div>

<!-- Summary Card -->
<div class="bg-surface-container-low/70 rounded-2xl p-4 flex flex-col gap-3">
  <div class="flex items-center justify-between">
    <span class="font-body-sm text-body-sm text-on-surface-variant">Yuran Kursus</span>
    <span class="font-headline-sm text-headline-sm text-primary font-bold tabular-nums">RM 120.00</span>
  </div>
  <div class="h-px bg-outline/15"></div>
  <ul class="flex flex-col gap-2">
    <li class="flex items-center gap-2 font-body-sm text-body-sm text-on-surface">
      <span class="material-symbols-outlined text-[18px] text-tertiary">check_circle</span>
      <span>Akses penuh 3 modul &amp; set data latihan</span>
    </li>
    <li class="flex items-center gap-2 font-body-sm text-body-sm text-on-surface">
      <span class="material-symbols-outlined text-[18px] text-tertiary">check_circle</span>
      <span>Sijil Digital Rasmi UUM CoPED</span>
    </li>
    <li class="flex items-center gap-2 font-body-sm text-body-sm text-on-surface">
      <span class="material-symbols-outlined text-[18px] text-tertiary">check_circle</span>
      <span>Akses seumur hidup tanpa had masa</span>
    </li>
  </ul>
</div>

<!-- Actions -->
<div class="flex flex-col gap-2.5">
  <button type="button" class="w-full h-12 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-md-medium text-body-md-medium font-semibold flex items-center justify-center gap-2">
    <span class="material-symbols-outlined text-[18px]">lock</span>
    <span>Bayar &amp; Daftar · RM 120</span>
  </button>
  <button type="button" class="w-full h-11 rounded-xl bg-surface-container-low text-on-surface font-body-sm font-medium hover:bg-surface-container transition-colors">
    Batal
  </button>
</div>
```

  </section>

</body></html>

<!-- Course Detail - Enrollment Success -->

<!DOCTYPE html><html class="light" lang="ms"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>Course Detail - Enrollment Success</title>
  <link href="https://fonts.googleapis.com" rel="preconnect">
  <link crossorigin href="https://fonts.gstatic.com" rel="preconnect">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'outline-variant': '#c4c5d7',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'tertiary': '#004f35',
            'tertiary-fixed': '#85f8c4',
            'inverse-surface': '#283044'
          },
          fontFamily: {
            'headline-md': ['Plus Jakarta Sans'],
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-md-medium': ['DM Sans'],
            'body-sm': ['DM Sans'],
            'label-mono-sm': ['JetBrains Mono']
          },
          fontSize: {
            'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '700' }],
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-md-medium': ['15px', { lineHeight: '24px', fontWeight: '500' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }],
            'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="bb9396b3eb544780===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; background-color: #faf8ff; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    .material-symbols-outlined {
      display: inline-block;
      width: 1em;
      height: 1em;
      line-height: 1 !important;
      box-sizing: content-box;
      overflow: hidden;
      white-space: nowrap;
      direction: ltr;
      vertical-align: middle;
    }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; background-color: #faf8ff; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    .material-symbols-outlined {
      display: inline-block;
      width: 1em;
      height: 1em;
      line-height: 1 !important;
      box-sizing: content-box;
      overflow: hidden;
      white-space: nowrap;
      direction: ltr;
      vertical-align: middle;
    }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col justify-between antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Minimal Top Bar -->
  <header class="w-full pt-safe px-5 pt-4 flex items-center justify-end max-w-md mx-auto">
    <button aria-label="Tutup" type="button" onclick="history.back()" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-secondary transition-colors">
      <span class="material-symbols-outlined text-[20px]">close</span>
    </button>
  </header>

  <!-- Main Success Content -->

  <main class="flex-1 w-full max-w-md mx-auto px-5 flex flex-col justify-center gap-6 py-6">
    <!-- Hero Confirmation -->
    <section class="flex flex-col items-center text-center gap-3">
      <div class="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-tertiary flex items-center justify-center">
        <span class="material-symbols-outlined text-[34px]" style="font-variation-settings: &#39;FILL&#39; 1;">check_circle</span>
      </div>
      <div class="flex flex-col gap-1.5">
        <h1 class="font-headline-md text-headline-md text-on-surface font-bold tracking-tight">
          Pendaftaran Berjaya!
        </h1>
        <p class="font-body-sm text-body-sm text-on-surface-variant max-w-[280px] mx-auto">
          Anda kini berdaftar dalam kursus ini dan boleh mula belajar bila-bila masa.
        </p>
      </div>
    </section>

```
<!-- Enrolled Course Summary Card -->
<section class="bg-surface-container-lowest rounded-2xl p-5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-outline-variant/40 flex flex-col gap-4">
  <div class="flex items-center justify-between gap-2">
    <span class="px-2.5 py-0.5 rounded-full bg-teal-50/70 border border-teal-200/80 text-teal-800 text-[11px] font-semibold">
      Sains Data
    </span>
    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-tertiary text-[11px] font-semibold">
      <span class="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
      Aktif
    </span>
  </div>

  <div class="flex flex-col gap-1">
    <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold leading-snug">
      Analitik Data &amp; Power BI
    </h2>
    <p class="font-body-sm text-body-sm text-on-surface-variant">
      Prof. Madya Dr. Azman · 3 Modul · 8 Jam
    </p>
  </div>

  <div class="h-px bg-surface-container-low"></div>

  <!-- Compact Receipt Details -->
  <div class="flex flex-col gap-2">
    <div class="flex items-center justify-between text-[13px]">
      <span class="text-on-surface-variant">No. Rujukan</span>
      <span class="font-label-mono-sm text-label-mono-sm text-on-surface tabular-nums">#CP-2026-8412</span>
    </div>
    <div class="flex items-center justify-between text-[13px]">
      <span class="text-on-surface-variant">Bayaran Selesai</span>
      <span class="font-semibold text-on-surface tabular-nums">RM 120.00</span>
    </div>
    <div class="flex items-center justify-between text-[13px]">
      <span class="text-on-surface-variant">Sijil Digital</span>
      <span class="font-medium text-tertiary">UUM CoPED Disertakan</span>
    </div>
  </div>
</section>
```

  </main>

  <!-- Bottom Actions -->

  <footer class="w-full max-w-md mx-auto px-5 pb-8 pb-safe flex flex-col gap-2.5">
    <button type="button" class="w-full h-12 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-colors text-on-primary font-body-md-medium text-body-md-medium font-semibold flex items-center justify-center gap-2">
      <span>Mula Belajar Sekarang</span>
      <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
    </button>
    <button type="button" class="w-full h-11 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm font-medium transition-colors">
      Lihat Kursus Saya
    </button>
  </footer>

</body></html>

<!-- Course Action Modals - Rate & Unenroll -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>Course Action Modals - Rate &amp; Unenroll</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'outline-variant': '#c4c5d7',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'error': '#ba1a1a',
            'error-container': '#ffdad6',
            'inverse-surface': '#283044'
          },
          fontFamily: {
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-sm': ['DM Sans']
          },
          fontSize: {
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="0ba675801a780929===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
    }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
    }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col justify-between antialiased relative overflow-hidden" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Dimmed My Courses Context -->
  <div class="px-4 pt-6 opacity-35 pointer-events-none select-none flex flex-col gap-4">
    <h2 class="font-headline-sm text-headline-sm font-bold">Kursus Saya</h2>
    <div class="bg-surface-container-lowest rounded-2xl p-4 h-28"></div>
    <div class="bg-surface-container-lowest rounded-2xl p-4 h-28"></div>
  </div>

  <!-- Scrim -->

  <div class="fixed inset-0 bg-inverse-surface/45 z-30"></div>

  <!-- Modal Switcher Pill (Preview any of the 3 shared modals) -->

  <div class="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 p-1 rounded-full bg-surface-container-lowest shadow-lg">
    <button type="button" onclick="showModal(&#39;menu&#39;)" data-m="menu" class="m-tab px-3 py-1.5 rounded-full text-[12px] font-medium text-secondary">Menu</button>
    <button type="button" onclick="showModal(&#39;rate&#39;)" data-m="rate" class="m-tab px-3 py-1.5 rounded-full text-[12px] font-semibold bg-primary-container text-on-primary">Rate</button>
    <button type="button" onclick="showModal(&#39;unenroll&#39;)" data-m="unenroll" class="m-tab px-3 py-1.5 rounded-full text-[12px] font-medium text-secondary">Unenroll</button>
  </div>

  <!-- 1. CourseActionsMenu Bottom Sheet -->

  <section id="modal-menu" class="modal-box hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest rounded-t-3xl px-5 pt-3 pb-6 pb-safe shadow-2xl max-w-md mx-auto flex-col gap-3">
    <div class="w-10 h-1 rounded-full bg-outline/30 mx-auto"></div>
    <div class="pb-1">
      <h1 class="font-headline-sm text-headline-sm font-bold text-on-surface">Automasi Data dengan Python</h1>
      <p class="font-body-sm text-body-sm text-on-surface-variant">Tindakan kursus</p>
    </div>
    <button type="button" onclick="showModal(&#39;rate&#39;)" class="w-full p-3.5 rounded-xl bg-surface-container-low/70 flex items-center gap-3 text-left hover:bg-surface-container transition-colors">
      <span class="material-symbols-outlined text-[20px] text-primary">star</span>
      <span class="font-body-sm font-semibold text-on-surface">Nilai Kursus Ini</span>
    </button>
    <button type="button" class="w-full p-3.5 rounded-xl bg-surface-container-low/70 flex items-center gap-3 text-left hover:bg-surface-container transition-colors">
      <span class="material-symbols-outlined text-[20px] text-secondary">share</span>
      <span class="font-body-sm font-semibold text-on-surface">Kongsi Kursus</span>
    </button>
    <button type="button" onclick="showModal(&#39;unenroll&#39;)" class="w-full p-3.5 rounded-xl bg-error-container/40 flex items-center gap-3 text-left hover:bg-error-container/70 transition-colors">
      <span class="material-symbols-outlined text-[20px] text-error">logout</span>
      <span class="font-body-sm font-semibold text-error">Batal Pendaftaran</span>
    </button>
  </section>

  <!-- 2. RateCourseModal (Default Active) -->

  <section id="modal-rate" class="modal-box fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest rounded-t-3xl px-5 pt-3 pb-6 pb-safe shadow-2xl max-w-md mx-auto flex flex-col gap-4">
    <div class="w-10 h-1 rounded-full bg-outline/30 mx-auto"></div>
    <div class="flex items-start justify-between gap-3">
      <div class="flex flex-col gap-0.5">
        <h1 class="font-headline-sm text-headline-sm font-bold text-on-surface">Nilai Kursus</h1>
        <p class="font-body-sm text-body-sm text-on-surface-variant">Automasi Data dengan Python</p>
      </div>
      <button aria-label="Tutup" type="button" class="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-secondary">
        <span class="material-symbols-outlined text-[20px]">close</span>
      </button>
    </div>

```
<!-- 5-Star Selector -->
<div class="flex items-center justify-center gap-2 py-2">
  <button type="button" onclick="setStars(1)" class="star-btn text-amber-500"><span class="material-symbols-outlined text-[32px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span></button>
  <button type="button" onclick="setStars(2)" class="star-btn text-amber-500"><span class="material-symbols-outlined text-[32px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span></button>
  <button type="button" onclick="setStars(3)" class="star-btn text-amber-500"><span class="material-symbols-outlined text-[32px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span></button>
  <button type="button" onclick="setStars(4)" class="star-btn text-amber-500"><span class="material-symbols-outlined text-[32px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span></button>
  <button type="button" onclick="setStars(5)" class="star-btn text-amber-500"><span class="material-symbols-outlined text-[32px]" style="font-variation-settings: &#39;FILL&#39; 1;">star</span></button>
</div>

<!-- Review Input -->
<textarea rows="3" placeholder="Kongsi pengalaman pembelajaran anda (pilihan)..." class="w-full rounded-xl bg-surface-container-low/70 border border-outline-variant/40 p-3 font-body-sm text-body-sm text-on-surface outline-none focus:border-primary-container"></textarea>

<button type="button" class="w-full h-12 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-body-sm font-semibold transition-colors">
  Hantar Penilaian
</button>
```

  </section>

  <!-- 3. UnenrollConfirmModal -->

  <section id="modal-unenroll" class="modal-box hidden fixed inset-0 z-40 items-center justify-center px-5">
    <div class="w-full max-w-sm bg-surface-container-lowest rounded-3xl p-5 shadow-2xl flex flex-col gap-4 text-center">
      <div class="w-12 h-12 rounded-full bg-error-container/60 text-error flex items-center justify-center mx-auto">
        <span class="material-symbols-outlined text-[24px]">warning</span>
      </div>
      <div class="flex flex-col gap-1">
        <h1 class="font-headline-sm text-headline-sm font-bold text-on-surface">Batal Pendaftaran?</h1>
        <p class="font-body-sm text-body-sm text-on-surface-variant">
          Kemajuan anda dalam kursus Automasi Data dengan Python akan disimpan jika anda mendaftar semula nanti.
        </p>
      </div>
      <div class="grid grid-cols-2 gap-3 pt-1">
        <button type="button" onclick="showModal(&#39;menu&#39;)" class="h-11 rounded-xl bg-surface-container-low text-on-surface font-body-sm font-medium">
          Kekalkan
        </button>
        <button type="button" class="h-11 rounded-xl bg-error text-on-primary font-body-sm font-semibold">
          Ya, Batal
        </button>
      </div>
    </div>
  </section>

  <script>
    function showModal(name) {
      document.querySelectorAll('.modal-box').forEach(b => {
        b.classList.add('hidden');
        b.classList.remove('flex');
      });
      const target = document.getElementById('modal-' + name);
      target.classList.remove('hidden');
      target.classList.add('flex');

      document.querySelectorAll('.m-tab').forEach(t => {
        if (t.dataset.m === name) {
          t.className = 'm-tab px-3 py-1.5 rounded-full text-[12px] font-semibold bg-primary-container text-on-primary';
        } else {
          t.className = 'm-tab px-3 py-1.5 rounded-full text-[12px] font-medium text-secondary';
        }
      });
    }

    function setStars(count) {
      document.querySelectorAll('.star-btn').forEach((btn, idx) => {
        const icon = btn.querySelector('span');
        if (idx < count) {
          btn.classList.add('text-amber-500');
          btn.classList.remove('text-outline-variant');
          icon.style.fontVariationSettings = "'FILL' 1";
        } else {
          btn.classList.remove('text-amber-500');
          btn.classList.add('text-outline-variant');
          icon.style.fontVariationSettings = "'FILL' 0";
        }
      });
    }
  </script>

</body></html>

pathways + enroll course

////////////////////////////////////////////

<!-- CoPED PULSE - Account Settings -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><title>Account Settings - CoPED PULSE</title><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: 'class', theme: { extend: { colors: { 'primary-container': '#1d4ed8', 'primary': '#0037b0', 'surface-container-highest': '#dae2fd', 'surface-container-high': '#e2e7ff', 'secondary': '#515f74', 'surface-container-low': '#f2f3ff', 'error': '#ba1a1a', 'inverse-surface': '#283044', 'surface': '#faf8ff', 'outline': '#747686', 'outline-variant': '#c4c5d7', 'on-error-container': '#93000a', 'tertiary-container': '#006948', 'surface-container': '#eaedff', 'on-surface-variant': '#434655', 'on-secondary-fixed': '#0d1c2e', 'on-primary': '#ffffff', 'surface-container-lowest': '#ffffff', 'tertiary-fixed-dim': '#68dba9', 'error-container': '#ffdad6', 'on-tertiary-fixed-variant': '#005137', 'on-error': '#ffffff', 'secondary-fixed': '#d5e3fc', 'inverse-on-surface': '#eef0ff', 'on-secondary-container': '#57657a', 'on-secondary': '#ffffff', 'on-secondary-fixed-variant': '#3a485b', 'on-tertiary': '#ffffff', 'surface-dim': '#d2d9f4', 'on-primary-container': '#cad3ff', 'on-primary-fixed': '#001551', 'secondary-container': '#d5e3fc', 'surface-variant': '#dae2fd', 'on-primary-fixed-variant': '#0039b5', 'inverse-primary': '#b7c4ff', 'on-surface': '#131b2e', 'on-tertiary-fixed': '#002114', 'background': '#faf8ff', 'on-tertiary-container': '#76eab6', 'primary-fixed-dim': '#b7c4ff', 'on-background': '#131b2e', 'primary-fixed': '#dce1ff', 'surface-tint': '#2151da', 'tertiary-fixed': '#85f8c4', 'secondary-fixed-dim': '#b9c7df', 'surface-bright': '#faf8ff', 'tertiary': '#004f35' }, borderRadius: { 'DEFAULT': '0.25rem', 'lg': '0.5rem', 'xl': '0.75rem', 'full': '9999px' }, spacing: { 'margin-mobile': '1rem', 'gutter': '1.5rem', 'space-lg': '1.5rem', 'margin': '2rem', 'space-xs': '0.25rem', 'gutter-mobile': '1rem', 'space-md': '1rem', 'space-xl': '2.5rem', 'space-sm': '0.5rem' }, fontFamily: { 'headline-md': ['Plus Jakarta Sans'], 'label-mono': ['JetBrains Mono'], 'body-md-medium': ['DM Sans'], 'label-mono-sm': ['JetBrains Mono'], 'body-lg': ['DM Sans'], 'headline-lg-mobile': ['Plus Jakarta Sans'], 'body-sm': ['DM Sans'], 'display-lg-mobile': ['Plus Jakarta Sans'], 'headline-lg': ['Plus Jakarta Sans'], 'headline-sm': ['Plus Jakarta Sans'], 'display-lg': ['Plus Jakarta Sans'], 'body-md': ['DM Sans'] }, fontSize: { 'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }], 'label-mono': ['13px', { lineHeight: '18px', letterSpacing: '0.02em', fontWeight: '500' }], 'body-md-medium': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '500' }], 'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }], 'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0em', fontWeight: '400' }], 'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }], 'body-sm': ['13px', { lineHeight: '20px', letterSpacing: '0.005em', fontWeight: '400' }], 'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }], 'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.025em', fontWeight: '700' }], 'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '400' }] } } } };</script><style>@layer base { html, body { width: 100vw; margin: 0; padding: 0; } body { overscroll-behavior: none; } .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); } .pt-safe { padding-top: env(safe-area-inset-top, 0px); } } ::-webkit-scrollbar { display: none; }</style></head>

<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased selection:bg-primary/10 selection:text-primary" data-stitch-vh="min-h-[884px]===min-h-screen">
<!-- Minimal Contextual Top Bar -->
<header class="sticky top-0 z-30 pt-safe bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
<div class="h-16 px-gutter-mobile flex items-center justify-between">
<button aria-label="Close settings" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container active:scale-95 transition-all flex items-center justify-center text-on-surface" type="button">
<span class="material-symbols-outlined text-[20px]">arrow_back</span>
</button>
<h1 class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">Tetapan Akaun</h1>
<div aria-hidden="true" class="w-10 h-10"></div>
</div>
</header>
<!-- Main Content -->
<main class="flex-1 w-full px-gutter-mobile pt-6 pb-12 space-y-6">
<!-- Profile & Contact Section -->
<section class="space-y-3" data-purpose="profile-contact-details">
<h2 class="font-body-sm text-body-sm font-semibold text-on-surface-variant px-1">
      Profil &amp; Hubungan
    </h2>
<div class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-4">
<!-- Avatar Row -->
<div class="flex items-center gap-3.5">
<img alt="Ahmad Abbas profile picture" class="w-14 h-14 rounded-full object-cover shrink-0" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ">
<div class="flex items-center gap-2">
<button class="px-3.5 py-2 rounded-xl bg-surface-container-low text-primary font-body-sm font-semibold hover:bg-surface-container transition-colors" type="button">
            Tukar foto
          </button>
<button class="px-2.5 py-2 rounded-xl text-on-surface-variant hover:text-error font-body-sm font-medium transition-colors" type="button">
            Buang
          </button>
</div>
</div>
<!-- Form Fields -->
<form class="space-y-3.5" onsubmit="event.preventDefault()">
<div>
<label class="block font-body-sm text-body-sm font-medium text-on-surface-variant mb-1" for="fullName">
            Nama penuh
          </label>
<input class="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-sm outline-none focus:ring-2 focus:ring-primary-container/20 transition-all" id="fullName" name="fullName" type="text" value="Ahmad Abbas">
</div>
<div>
<label class="block font-body-sm text-body-sm font-medium text-on-surface-variant mb-1" for="email">
            Alamat e-mel
          </label>
<input class="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-sm outline-none focus:ring-2 focus:ring-primary-container/20 transition-all" id="email" name="email" type="email" value="ahmad.t1@moe-dl.edu.my">
</div>
<div>
<label class="block font-body-sm text-body-sm font-medium text-on-surface-variant mb-1" for="phone">
            Nombor telefon
          </label>
<input class="w-full h-11 px-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-sm outline-none focus:ring-2 focus:ring-primary-container/20 transition-all" id="phone" name="phone" type="tel" value="+60 13-701 4420">
</div>
<button class="w-full h-11 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-body-md-medium text-body-sm active:scale-[0.99] transition-all mt-1" type="submit">
          Simpan Perubahan
        </button>
</form>
</div>
</section>
<!-- Security Section -->
<section class="space-y-3" data-purpose="security-and-password">
<h2 class="font-body-sm text-body-sm font-semibold text-on-surface-variant px-1">
      Keselamatan
    </h2>
<div class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] space-y-3.5">
<form class="space-y-3.5" onsubmit="event.preventDefault()">
<div>
<label class="block font-body-sm text-body-sm font-medium text-on-surface-variant mb-1" for="currentPassword">
            Kata laluan semasa
          </label>
<div class="relative flex items-center">
<input class="w-full h-11 pl-3.5 pr-10 rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-body-sm outline-none focus:ring-2 focus:ring-primary-container/20 transition-all" id="currentPassword" placeholder="Masukkan kata laluan semasa" type="password">
<button aria-label="Toggle password visibility" class="absolute right-3 text-outline hover:text-on-surface transition-colors" type="button">
<span class="material-symbols-outlined text-[18px]">visibility</span>
</button>
</div>
</div>
<div>
<label class="block font-body-sm text-body-sm font-medium text-on-surface-variant mb-1" for="newPassword">
            Kata laluan baharu
          </label>
<div class="relative flex items-center">
<input class="w-full h-11 pl-3.5 pr-10 rounded-xl bg-surface-container-low text-on-surface placeholder:text-outline font-body-md text-body-sm outline-none focus:ring-2 focus:ring-primary-container/20 transition-all" id="newPassword" placeholder="Minimum 6 aksara" type="password">
<button aria-label="Toggle password visibility" class="absolute right-3 text-outline hover:text-on-surface transition-colors" type="button">
<span class="material-symbols-outlined text-[18px]">visibility</span>
</button>
</div>
</div>
<button class="w-full h-11 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-body-md-medium text-body-sm transition-all" type="button">
          Kemaskini Kata Laluan
        </button>
</form>
</div>
</section>
<!-- Appearance Section -->
<section class="space-y-3" data-purpose="appearance-section">
<h2 class="font-body-sm text-body-sm font-semibold text-on-surface-variant px-1">
      Paparan
    </h2>
<div class="bg-surface-container-lowest rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] divide-y divide-surface-container-low overflow-hidden">
<button class="w-full p-4 flex items-center justify-between text-left hover:bg-surface-container-low/50 transition-colors" type="button">
<span class="font-body-md-medium text-body-sm text-on-surface font-semibold">Siang Hangat</span>
<span class="material-symbols-outlined text-primary text-[20px]">check_circle</span>
</button>
<button class="w-full p-4 flex items-center justify-between text-left hover:bg-surface-container-low/50 transition-colors" type="button">
<span class="font-body-md-medium text-body-sm text-on-surface">Gelap Lembut</span>
</button>
<button class="w-full p-4 flex items-center justify-between text-left hover:bg-surface-container-low/50 transition-colors" type="button">
<span class="font-body-md-medium text-body-sm text-on-surface">Ikut Peranti</span>
</button>
</div>
</section>
<!-- App Preferences Section -->
<section class="space-y-3" data-purpose="app-preferences">
<h2 class="font-body-sm text-body-sm font-semibold text-on-surface-variant px-1">
      Keutamaan
    </h2>
<div class="bg-surface-container-lowest rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] divide-y divide-surface-container-low overflow-hidden">
<div class="p-4 flex items-center justify-between cursor-pointer hover:bg-surface-container-low/50 transition-colors">
<div class="flex flex-col">
<span class="font-body-md-medium text-body-sm text-on-surface font-semibold">Organisasi</span>
<span class="font-body-sm text-[12px] text-primary">UUM CoPED</span>
</div>
<span class="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
</div>
<div class="p-4 flex items-center justify-between cursor-pointer hover:bg-surface-container-low/50 transition-colors">
<span class="font-body-md-medium text-body-sm text-on-surface">Ulang panduan pelajaran</span>
<span class="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
</div>
<div class="p-4 flex items-center justify-between cursor-pointer hover:bg-surface-container-low/50 transition-colors">
<span class="font-body-md-medium text-body-sm text-on-surface">Tetap semula kursus berdaftar</span>
<span class="material-symbols-outlined text-outline text-[20px]">delete_outline</span>
</div>
<div class="p-4 flex items-center justify-between cursor-pointer hover:bg-error-container/30 transition-colors">
<span class="font-body-md-medium text-body-sm text-error font-semibold">Log keluar</span>
<span class="material-symbols-outlined text-error text-[20px]">logout</span>
</div>
</div>
</section>
</main>
</body></html>

<!-- CoPED PULSE - Profile (Standardised) -->

<!DOCTYPE html><html class="light" lang="en"><head><meta charset="utf-8"><meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport"><meta content="mobile_tab" name="shell-type"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"><script src="https://cdn.tailwindcss.com"></script><script id="tailwind-config">tailwind.config = { darkMode: 'class', theme: { extend: { colors: { 'primary-container': '#1d4ed8', 'primary': '#0037b0', 'surface-container-highest': '#dae2fd', 'surface-container-high': '#e2e7ff', 'secondary': '#515f74', 'surface-container-low': '#f2f3ff', 'error': '#ba1a1a', 'inverse-surface': '#283044', 'surface': '#faf8ff', 'outline': '#747686', 'outline-variant': '#c4c5d7', 'on-error-container': '#93000a', 'tertiary-container': '#006948', 'surface-container': '#eaedff', 'on-surface-variant': '#434655', 'on-secondary-fixed': '#0d1c2e', 'on-primary': '#ffffff', 'surface-container-lowest': '#ffffff', 'tertiary-fixed-dim': '#68dba9', 'error-container': '#ffdad6', 'on-tertiary-fixed-variant': '#005137', 'on-error': '#ffffff', 'secondary-fixed': '#d5e3fc', 'inverse-on-surface': '#eef0ff', 'on-secondary-container': '#57657a', 'on-secondary': '#ffffff', 'on-secondary-fixed-variant': '#3a485b', 'on-tertiary': '#ffffff', 'surface-dim': '#d2d9f4', 'on-primary-container': '#cad3ff', 'on-primary-fixed': '#001551', 'secondary-container': '#d5e3fc', 'surface-variant': '#dae2fd', 'on-primary-fixed-variant': '#0039b5', 'inverse-primary': '#b7c4ff', 'on-surface': '#131b2e', 'on-tertiary-fixed': '#002114', 'background': '#faf8ff', 'on-tertiary-container': '#76eab6', 'primary-fixed-dim': '#b7c4ff', 'on-background': '#131b2e', 'primary-fixed': '#dce1ff', 'surface-tint': '#2151da', 'tertiary-fixed': '#85f8c4', 'secondary-fixed-dim': '#b9c7df', 'surface-bright': '#faf8ff', 'tertiary': '#004f35' }, borderRadius: { 'DEFAULT': '0.25rem', 'lg': '0.5rem', 'xl': '0.75rem', 'full': '9999px' }, spacing: { 'margin-mobile': '1rem', 'gutter': '1.5rem', 'space-lg': '1.5rem', 'margin': '2rem', 'space-xs': '0.25rem', 'gutter-mobile': '1rem', 'space-md': '1rem', 'space-xl': '2.5rem', 'space-sm': '0.5rem' }, fontFamily: { 'headline-md': ['Plus Jakarta Sans'], 'label-mono': ['JetBrains Mono'], 'body-md-medium': ['DM Sans'], 'label-mono-sm': ['JetBrains Mono'], 'body-lg': ['DM Sans'], 'headline-lg-mobile': ['Plus Jakarta Sans'], 'body-sm': ['DM Sans'], 'display-lg-mobile': ['Plus Jakarta Sans'], 'headline-lg': ['Plus Jakarta Sans'], 'headline-sm': ['Plus Jakarta Sans'], 'display-lg': ['Plus Jakarta Sans'], 'body-md': ['DM Sans'] }, fontSize: { 'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }], 'label-mono': ['13px', { lineHeight: '18px', letterSpacing: '0.02em', fontWeight: '500' }], 'body-md-medium': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '500' }], 'label-mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '500' }], 'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0em', fontWeight: '400' }], 'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }], 'body-sm': ['13px', { lineHeight: '20px', letterSpacing: '0.005em', fontWeight: '400' }], 'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }], 'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }], 'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.025em', fontWeight: '700' }], 'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '400' }] } } } };</script><style>@layer base { html, body { width: 100vw; margin: 0; padding: 0; } body { overscroll-behavior: none; } .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); } .pt-safe { padding-top: env(safe-area-inset-top, 0px); } main > :first-child { margin-top: 0 !important; } main > :last-child { margin-bottom: 0 !important; } } ::-webkit-scrollbar { display: none; }</style><style data-stitch-css-vh="08cd4b111bbde276===
    body {
      min-height: max(884px, 100dvh);
    }
  ">
    body {
      min-height: max(884px, 884px);
    }
  </style>
  </head><body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased selection:bg-primary/10 selection:text-primary" data-stitch-vh="min-h-[884px]===min-h-screen"><header class="fixed top-0 w-full z-50 pt-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 px-gutter-mobile flex items-center justify-between"><div class="flex flex-col justify-center select-none"><div class="flex items-center gap-space-xs"><span class="font-headline-sm text-headline-sm text-primary tracking-tight font-bold">CoPED</span><span class="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">PULSE</span><span class="w-1.5 h-1.5 rounded-full bg-primary-container ml-0.5"></span></div><span class="font-label-mono-sm text-label-mono-sm text-on-surface-variant truncate max-w-[210px]">Universiti Utara Malaysia · Lifelong Learning</span></div><div class="flex items-center gap-space-xs"><button aria-label="Notifications" class="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface transition-colors"><span class="material-symbols-outlined text-[22px]">notifications</span></button><img alt="Ahmad Abbas" class="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-outline-variant/40" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ"></div></div></header><main class="flex-1 w-full bg-surface pt-20 pb-24 px-gutter-mobile flex flex-col"><div class="flex flex-col w-full pb-6 space-y-6">
<!-- Clean Profile Header -->
<section class="w-full bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3">
<div class="flex items-center gap-3.5 min-w-0">
<img class="w-14 h-14 rounded-full object-cover shrink-0" data-alt="Portrait photo of Ahmad Abbas" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ">
<div class="min-w-0 flex flex-col">
<h1 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">Ahmad Abbas</h1>
<p class="font-body-sm text-body-sm text-on-surface-variant truncate">ahmad.t1@moe-dl.edu.my</p>
</div>
</div>
<button aria-label="Tetapan Akaun" class="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-low text-secondary hover:text-on-surface transition-colors" id="btnSettings">
<span class="material-symbols-outlined text-[20px]">settings</span>
</button>
</section>
<!-- Clean 3-Stat Row -->
<section aria-label="Statistik Pembelajaran" class="w-full grid grid-cols-3 gap-3">
<div class="bg-surface-container-lowest rounded-2xl p-3.5 flex flex-col items-center text-center shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
<span class="font-headline-sm text-headline-sm text-on-surface font-bold">7 Hari</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Streak</span>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-3.5 flex flex-col items-center text-center shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
<span class="font-headline-sm text-headline-sm text-primary font-bold">2</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Sijil</span>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-3.5 flex flex-col items-center text-center shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
<span class="font-headline-sm text-headline-sm text-on-surface font-bold">28 Jam</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Belajar</span>
</div>
</section>
<!-- Certificates Section -->
<section class="flex flex-col gap-3">
<h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Sijil Rasmi (2)</h2>
<!-- Certificate Card 1 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3">
<div class="flex flex-col gap-1">
<h3 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold leading-snug">
          Matematik Tingkatan 1 KSSM: Nombor Nisbah &amp; Algebra
        </h3>
<p class="font-body-sm text-body-sm text-on-surface-variant">
          Tamat 30 Nov 2026 · <span class="text-tertiary font-medium">100%</span>
</p>
</div>
<div class="flex items-center gap-2">
<button class="flex-1 h-10 rounded-xl bg-primary-container text-on-primary font-body-sm font-medium flex items-center justify-center gap-1.5 hover:bg-primary transition-colors" onclick="handleCertificateModal(&#39;Matematik Tingkatan 1 KSSM: Nombor Nisbah &amp; Algebra&#39;, &#39;COPED-MTH-014&#39;, &#39;30 Nov 2026&#39;, &#39;100%&#39;)">
<span class="material-symbols-outlined text-[18px]">verified</span>
<span>Lihat Sijil</span>
</button>
<button aria-label="Kongsi sijil" class="w-10 h-10 rounded-xl bg-surface-container-low text-on-surface flex items-center justify-center hover:bg-surface-container transition-colors" onclick="handleShare(&#39;Matematik Tingkatan 1 KSSM: Nombor Nisbah &amp; Algebra&#39;, &#39;COPED-MTH-014&#39;)">
<span class="material-symbols-outlined text-[18px]">share</span>
</button>
</div>
</article>
<!-- Certificate Card 2 -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3">
<div class="flex flex-col gap-1">
<h3 class="font-body-md-medium text-body-md-medium text-on-surface font-semibold leading-snug">
          Keselamatan Siber &amp; Perlindungan Data Maritim
        </h3>
<p class="font-body-sm text-body-sm text-on-surface-variant">
          Tamat 18 Nov 2026 · <span class="text-tertiary font-medium">100%</span>
</p>
</div>
<div class="flex items-center gap-2">
<button class="flex-1 h-10 rounded-xl bg-primary-container text-on-primary font-body-sm font-medium flex items-center justify-center gap-1.5 hover:bg-primary transition-colors" onclick="handleCertificateModal(&#39;Keselamatan Siber &amp; Perlindungan Data Maritim&#39;, &#39;UUM-CYB-998&#39;, &#39;18 Nov 2026&#39;, &#39;100%&#39;)">
<span class="material-symbols-outlined text-[18px]">verified</span>
<span>Lihat Sijil</span>
</button>
<button aria-label="Kongsi sijil" class="w-10 h-10 rounded-xl bg-surface-container-low text-on-surface flex items-center justify-center hover:bg-surface-container transition-colors" onclick="handleShare(&#39;Keselamatan Siber &amp; Perlindungan Data Maritim&#39;, &#39;UUM-CYB-998&#39;)">
<span class="material-symbols-outlined text-[18px]">share</span>
</button>
</div>
</article>
</section>
<!-- Interactive Certificate Viewer Modal -->
<dialog class="w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-surface-container-lowest text-on-surface p-6 shadow-2xl backdrop:bg-inverse-surface/40" id="certDialog">
<div class="flex flex-col items-center text-center space-y-4">
<div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[28px]">school</span>
</div>
<div>
<span class="text-[11px] text-primary uppercase font-bold tracking-wider">Sijil Rasmi UUM</span>
<h4 class="font-headline-sm text-headline-sm text-on-surface mt-1" id="modalCourseTitle">Tajuk Kursus</h4>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Ahmad Abbas</p>
</div>
<div class="w-full bg-surface-container-low rounded-xl p-3 flex flex-col space-y-1.5 font-body-sm text-left">
<div class="flex justify-between">
<span class="text-on-surface-variant">ID Sijil</span>
<span class="text-on-surface font-semibold" id="modalCertId">COPED-XXXX</span>
</div>
<div class="flex justify-between">
<span class="text-on-surface-variant">Tarikh</span>
<span class="text-on-surface" id="modalCertDate">--</span>
</div>
<div class="flex justify-between">
<span class="text-on-surface-variant">Keputusan</span>
<span class="text-tertiary font-semibold" id="modalCertGrade">100%</span>
</div>
</div>
<div class="w-full flex flex-col gap-2 pt-1">
<button class="h-11 w-full rounded-xl bg-primary-container text-on-primary font-body-sm font-medium flex items-center justify-center gap-1.5" id="btnDownloadMock">
<span class="material-symbols-outlined text-[18px]">download</span>
          Muat Turun PDF
        </button>
<button class="h-11 w-full rounded-xl bg-surface-container-low text-on-surface font-body-sm font-medium flex items-center justify-center" onclick="document.getElementById(&#39;certDialog&#39;).close()">
          Tutup
        </button>
</div>
</div>
</dialog>
<!-- Interactive Feedback Toast -->
<div class="hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface font-body-sm text-body-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2" id="toastMessage">
<span class="material-symbols-outlined text-[18px] text-tertiary-fixed">check_circle</span>
<span id="toastText">Pautan berjaya disalin!</span>
</div>
</div>
<script>
  function showToast(message) {
    const toast = document.getElementById('toastMessage');
    const toastText = document.getElementById('toastText');
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 2500);
  }

function handleCertificateModal(title, certId, date, grade) {
const dialog = document.getElementById('certDialog');
if (!dialog) return;
document.getElementById('modalCourseTitle').textContent = title;
document.getElementById('modalCertId').textContent = certId;
document.getElementById('modalCertDate').textContent = date;
document.getElementById('modalCertGrade').textContent = grade;
dialog.showModal();
}

function handleShare(title, certId) {
if (navigator.share) {
navigator.share({
title: title,
text: `Lihat sijil rasmi saya di UUM CoPED PULSE: ${title} (${certId})`,
url: window\.location.href,
}).catch(() => {});
} else if (navigator.clipboard) {
navigator.clipboard.writeText(`Sijil UUM CoPED: ${title} [${certId}]`).then(() => {
showToast('Pautan sijil disalin!');
});
} else {
showToast('Pautan dikongsi!');
}
}

document.getElementById('btnSettings')?.addEventListener('click', () => {
showToast('Membuka Tetapan Akaun...');
});

document.getElementById('btnDownloadMock')?.addEventListener('click', () => {
showToast('Memuat turun PDF sijil...');
setTimeout(() => {
document.getElementById('certDialog')?.close();
}, 1200);
});
</script></main><nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]" data-active-classes="bg-surface-container-high text-primary font-body-md-medium"><div class="flex justify-around items-center h-16 px-space-xs"><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="catalog" href="#"><span class="material-symbols-outlined text-[22px]">explore</span><span class="font-label-mono-sm text-label-mono-sm">Catalog</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="pathways" href="#"><span class="material-symbols-outlined text-[22px]">school</span><span class="font-label-mono-sm text-label-mono-sm">Pathways</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="my-courses" href="#"><span class="material-symbols-outlined text-[22px]">menu_book</span><span class="font-label-mono-sm text-label-mono-sm">Courses</span></a><a class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl text-secondary hover:text-on-surface transition-all gap-0.5" data-path="search" href="#"><span class="material-symbols-outlined text-[22px]">search</span><span class="font-label-mono-sm text-label-mono-sm">Search</span></a><a aria-current="page" class="flex flex-col items-center justify-center min-w-[56px] h-12 px-space-xs rounded-xl transition-all gap-0.5 bg-surface-container-high text-primary font-body-md-medium" data-path="profile" href="#"><span class="material-symbols-outlined text-[22px]">person</span><span class="font-label-mono-sm text-label-mono-sm">Profile</span></a></div></nav></body></html>

<!-- Account Settings - Photo Cropper Modal -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>Account Settings - Photo Cropper Modal</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'inverse-surface': '#283044'
          },
          fontFamily: {
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-sm': ['DM Sans']
          },
          fontSize: {
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="3555beb795e1aad3===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
    }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
    }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col items-center justify-center antialiased relative overflow-hidden" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Dimmed Account Settings Background -->
  <div class="fixed inset-0 opacity-35 pointer-events-none select-none px-4 pt-6 flex flex-col gap-4">
    <div class="h-14 flex items-center justify-between">
      <span class="material-symbols-outlined">arrow_back</span>
      <span class="font-headline-sm text-headline-sm font-bold">Account Settings</span>
      <span class="w-6"></span>
    </div>
    <div class="bg-surface-container-lowest rounded-2xl p-4 h-24"></div>
    <div class="bg-surface-container-lowest rounded-2xl p-4 h-44"></div>
  </div>

  <!-- Scrim -->

  <div class="fixed inset-0 bg-inverse-surface/55 z-40"></div>

  <!-- Centered Photo Cropper Modal -->

  <section aria-modal="true" role="dialog" class="relative z-50 w-[calc(100%-2rem)] max-w-sm bg-surface-container-lowest rounded-3xl p-5 shadow-2xl flex flex-col gap-5">
    <div class="flex items-center justify-between">
      <h1 class="font-headline-sm text-headline-sm text-on-surface font-bold">Laras Foto Profil</h1>
      <button aria-label="Tutup" type="button" class="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-secondary">
        <span class="material-symbols-outlined text-[20px]">close</span>
      </button>
    </div>

```
<!-- 1:1 Square Cropper Frame with Circular Guide -->
<div class="relative w-full aspect-square rounded-2xl overflow-hidden bg-inverse-surface flex items-center justify-center">
  <img id="cropPreview" alt="Portrait of Ahmad Abbas" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMfgFRL-8ejDnJjYmNhw0RqE-qutTWKB9Zbh7iNBnlJIh5vFnhUGXryLjNuLeZh-JdEQ4OvuIQtDfSdkwLE5EenMw9iWAfL0hJeALv39z0fkrrtTXXjcjLf7JvijvWhIlC-tYXyXljQCtMLwL3RKPKvW3ncjNVukxvdBMkaTMYZtS13LxMeq5f8nT9Cp-BWDP1u-Jfi3Zq1mM4oLDfzRxk4Asgs4nF1VpTH0qwJQ" class="w-full h-full object-cover transition-transform duration-150" style="transform: scale(1.1);">
  <!-- Circular Mask Ring -->
  <div class="absolute inset-4 rounded-full border-2 border-white/90 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)] pointer-events-none"></div>
</div>

<!-- Zoom Slider -->
<div class="flex items-center gap-3">
  <span class="material-symbols-outlined text-[20px] text-secondary">zoom_out</span>
  <input id="zoomSlider" type="range" min="1" max="1.8" step="0.05" value="1.1" oninput="document.getElementById(&#39;cropPreview&#39;).style.transform = &#39;scale(&#39; + this.value + &#39;)&#39;" class="flex-1 accent-primary-container h-1.5 rounded-full bg-surface-container cursor-pointer">
  <span class="material-symbols-outlined text-[20px] text-secondary">zoom_in</span>
</div>

<!-- Actions -->
<div class="grid grid-cols-2 gap-3">
  <button type="button" class="h-11 rounded-xl bg-surface-container-low text-on-surface font-body-sm font-medium hover:bg-surface-container transition-colors">
    Batal
  </button>
  <button type="button" class="h-11 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-body-sm font-semibold transition-colors">
    Simpan Foto
  </button>
</div>
```

  </section>

</body></html>

profile + change pic setting
//////////////////////////////////

<!-- CoPED PULSE - 4-Stage Lesson Player & Guide -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>CoPED PULSE - 4-Stage Lesson Player &amp; Guide</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'outline-variant': '#c4c5d7',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'tertiary': '#004f35',
            'tertiary-container': '#006948',
            'inverse-surface': '#283044'
          },
          fontFamily: {
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-md-medium': ['DM Sans'],
            'body-sm': ['DM Sans'],
            'label-mono': ['JetBrains Mono'],
            'label-mono-sm': ['JetBrains Mono']
          },
          fontSize: {
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-md-medium': ['15px', { lineHeight: '24px', fontWeight: '500' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }],
            'label-mono': ['13px', { lineHeight: '18px', fontWeight: '500' }],
            'label-mono-sm': ['11px', { lineHeight: '16px', fontWeight: '500' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="e6d4608cdb9ee0c4===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Minimalist Contextual Top Bar -->
  <header class="fixed top-0 w-full z-40 pt-safe bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
    <div class="h-16 px-4 flex items-center justify-between gap-2">
      <button aria-label="Kembali" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface shrink-0" onclick="history.back()">
        <span class="material-symbols-outlined text-[20px]">arrow_back</span>
      </button>
      <div class="flex flex-col items-center min-w-0">
        <span class="font-body-sm font-semibold text-on-surface truncate">1.2 Automasi Skrip Python</span>
        <span class="text-[11px] text-on-surface-variant">Modul 1 · 15 minit</span>
      </div>
      <button aria-label="Panduan Studio" type="button" onclick="toggleGuide(true)" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-primary shrink-0">
        <span class="material-symbols-outlined text-[20px]">help</span>
      </button>
    </div>
    <!-- Subtle Stage Progress -->
    <div class="w-full h-1 bg-surface-container">
      <div id="stageProgress" class="w-1/4 h-full bg-primary-container transition-all duration-300"></div>
    </div>
  </header>

  <main class="flex-1 w-full max-w-md mx-auto pt-20 pb-28 px-4 flex flex-col gap-5">
    <!-- 4-Stage Tab Switcher -->
    <nav aria-label="Tahap Pelajaran" class="grid grid-cols-4 gap-1 p-1 bg-surface-container-low rounded-xl">
      <button type="button" onclick="switchStage(&#39;concept&#39;)" data-stage="concept" class="stage-tab py-2 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm text-center transition-all">
        Concept
      </button>
      <button type="button" onclick="switchStage(&#39;lab&#39;)" data-stage="lab" class="stage-tab py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">
        Lab
      </button>
      <button type="button" onclick="switchStage(&#39;notes&#39;)" data-stage="notes" class="stage-tab py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">
        Notes
      </button>
      <button type="button" onclick="switchStage(&#39;quiz&#39;)" data-stage="quiz" class="stage-tab py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">
        Quiz
      </button>
    </nav>

```
<!-- STAGE 1: CONCEPT -->
<section id="panel-concept" class="stage-panel flex flex-col gap-4">
  <!-- 3-Way Teaching Style Switcher -->
  <div class="flex items-center justify-between gap-2 bg-surface-container-lowest rounded-2xl p-2 shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
    <button type="button" onclick="setStyle(&#39;visual&#39;)" class="style-btn flex-1 py-1.5 rounded-xl bg-primary-container text-on-primary text-[12px] font-semibold transition-all">Visual</button>
    <button type="button" onclick="setStyle(&#39;practical&#39;)" class="style-btn flex-1 py-1.5 rounded-xl text-secondary text-[12px] font-medium hover:text-on-surface transition-all">Practical</button>
    <button type="button" onclick="setStyle(&#39;academic&#39;)" class="style-btn flex-1 py-1.5 rounded-xl text-secondary text-[12px] font-medium hover:text-on-surface transition-all">Academic</button>
  </div>

  <!-- Lesson Content Card -->
  <article class="bg-surface-container-lowest rounded-2xl p-5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3">
    <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Gelung Automasi Fail</h2>
    <p id="styleCopy" class="font-body-md text-body-md text-on-surface-variant leading-relaxed">
      Gunakan gelung <code class="font-label-mono text-primary bg-surface-container-low px-1.5 py-0.5 rounded">for</code> untuk memproses puluhan fail laporan secara serentak tanpa menyalin kod berulang kali.
    </p>

    <!-- Clean Visual Diagram Block -->
    <div class="bg-surface-container-low/70 rounded-xl p-4 flex items-center justify-between gap-2 mt-1">
      <div class="flex flex-col items-center gap-1 text-center flex-1">
        <span class="w-9 h-9 rounded-lg bg-surface-container-lowest text-primary flex items-center justify-center shadow-sm">
          <span class="material-symbols-outlined text-[18px]">folder_open</span>
        </span>
        <span class="text-[11px] font-medium text-on-surface">Input CSV</span>
      </div>
      <span class="material-symbols-outlined text-outline text-[18px]">arrow_forward</span>
      <div class="flex flex-col items-center gap-1 text-center flex-1">
        <span class="w-9 h-9 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shadow-sm">
          <span class="material-symbols-outlined text-[18px]">sync</span>
        </span>
        <span class="text-[11px] font-medium text-on-surface">Gelung For</span>
      </div>
      <span class="material-symbols-outlined text-outline text-[18px]">arrow_forward</span>
      <div class="flex flex-col items-center gap-1 text-center flex-1">
        <span class="w-9 h-9 rounded-lg bg-surface-container-lowest text-tertiary flex items-center justify-center shadow-sm">
          <span class="material-symbols-outlined text-[18px]">task_alt</span>
        </span>
        <span class="text-[11px] font-medium text-on-surface">Laporan</span>
      </div>
    </div>
  </article>
</section>

<!-- STAGE 2: INTERACTIVE LAB -->
<section id="panel-lab" class="stage-panel hidden flex-col gap-4">
  <article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3">
    <div class="flex items-center justify-between">
      <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Python Runner</h2>
      <span class="font-label-mono-sm text-label-mono-sm text-primary bg-surface-container-low px-2.5 py-1 rounded-full">main.py</span>
    </div>
    <textarea rows="5" class="w-full rounded-xl bg-inverse-surface text-white font-label-mono text-label-mono p-3.5 outline-none resize-none">files = [&#34;jan.csv&#34;, &#34;feb.csv&#34;, &#34;mac.csv&#34;]
```

for f in files:
print(f"Memproses {f} -> Selesai")</textarea>
<button type="button" onclick="runPython()" class="w-full h-11 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-body-sm font-semibold flex items-center justify-center gap-2 transition-colors">
<span class="material-symbols-outlined text-[18px]">play_arrow</span>
<span>Jalankan Kod</span>
</button> <div id="pyOutput" class="rounded-xl bg-surface-container-low p-3 font-label-mono-sm text-label-mono-sm text-on-surface leading-relaxed">
Memproses jan.csv -> Selesai<br>Memproses feb.csv -> Selesai<br>Memproses mac.csv -> Selesai </div> </article> </section>

```
<!-- STAGE 3: NOTES & PAPER-SCAN -->
<section id="panel-notes" class="stage-panel hidden flex-col gap-4">
  <article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3">
    <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Nota &amp; Paper-Scan</h2>
    <textarea rows="4" placeholder="Tulis nota ringkas anda di sini..." class="w-full rounded-xl bg-surface-container-low/60 p-3 font-body-sm text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-primary-container/20"></textarea>
    <button type="button" class="w-full h-11 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary font-body-sm font-semibold flex items-center justify-center gap-2 transition-colors">
      <span class="material-symbols-outlined text-[18px]">document_scanner</span>
      <span>Imbas Nota Kertas (Paper-Scan)</span>
    </button>
  </article>
</section>

<!-- STAGE 4: QUIZ -->
<section id="panel-quiz" class="stage-panel hidden flex-col gap-4">
  <article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3.5">
    <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Semakan Pantas</h2>
    <p class="font-body-sm text-body-sm text-on-surface-variant">Kata kunci manakah digunakan untuk mengulang setiap item dalam senarai Python?</p>
    <div class="flex flex-col gap-2">
      <button type="button" onclick="selectAnswer(this, true)" class="quiz-opt w-full p-3.5 rounded-xl bg-surface-container-low/70 text-left font-body-sm font-medium text-on-surface hover:bg-surface-container transition-all">A. for</button>
      <button type="button" onclick="selectAnswer(this, false)" class="quiz-opt w-full p-3.5 rounded-xl bg-surface-container-low/70 text-left font-body-sm font-medium text-on-surface hover:bg-surface-container transition-all">B. repeat</button>
      <button type="button" onclick="selectAnswer(this, false)" class="quiz-opt w-full p-3.5 rounded-xl bg-surface-container-low/70 text-left font-body-sm font-medium text-on-surface hover:bg-surface-container transition-all">C. switch</button>
    </div>
    <p id="quizFeedback" class="hidden font-body-sm font-medium"></p>
  </article>
</section>
```

  </main>

  <!-- Spotlight Tutorial Guide Overlay (Hidden by default, toggleable via ? button) -->

  <div id="spotlightGuide" class="hidden fixed inset-0 z-50 bg-inverse-surface/60 flex items-center justify-center px-5">
    <div class="w-full max-w-sm bg-surface-container-lowest rounded-2xl p-5 shadow-2xl flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <span class="px-2.5 py-0.5 rounded-full bg-surface-container-low text-primary text-[11px] font-semibold">Panduan Studio</span>
        <button type="button" onclick="toggleGuide(false)" class="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-secondary">
          <span class="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
      <div class="flex flex-col gap-1.5">
        <h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">4 Tahap Pembelajaran</h3>
        <p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          Mulakan dengan Concept, cuba kod terus dalam Lab, simpan nota dengan Paper-Scan, dan uji kefahaman di Quiz.
        </p>
      </div>
      <button type="button" onclick="toggleGuide(false)" class="w-full h-11 rounded-xl bg-primary-container text-on-primary font-body-sm font-semibold">
        Faham, Mula Belajar
      </button>
    </div>
  </div>

  <!-- Sticky Bottom Navigation -->

  <div class="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md px-4 py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
    <div class="max-w-md mx-auto flex items-center justify-between gap-3">
      <button type="button" class="h-11 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm font-medium">
        Sebelum
      </button>
      <button type="button" onclick="nextStage()" class="flex-1 h-11 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-body-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
        <span>Tahap Seterusnya</span>
        <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
      </button>
    </div>
  </div>

  <script>
    const stages = ['concept', 'lab', 'notes', 'quiz'];
    let currentStage = 0;

    function switchStage(name) {
      currentStage = stages.indexOf(name);
      document.querySelectorAll('.stage-panel').forEach(p => {
        p.classList.add('hidden');
        p.classList.remove('flex');
      });
      const activePanel = document.getElementById('panel-' + name);
      activePanel.classList.remove('hidden');
      activePanel.classList.add('flex');

      document.querySelectorAll('.stage-tab').forEach(t => {
        if (t.dataset.stage === name) {
          t.className = 'stage-tab py-2 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm text-center transition-all';
        } else {
          t.className = 'stage-tab py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all';
        }
      });

      const pct = ((currentStage + 1) / stages.length) * 100;
      document.getElementById('stageProgress').style.width = pct + '%';
    }

    function nextStage() {
      const next = (currentStage + 1) % stages.length;
      switchStage(stages[next]);
    }

    function setStyle(style) {
      const copy = {
        visual: 'Gunakan gelung for untuk memproses puluhan fail laporan secara serentak tanpa menyalin kod berulang kali.',
        practical: 'Contoh praktikal: Baca semua fail .csv dalam folder jualan dan gabungkan jumlah harian dalam 3 baris kod.',
        academic: 'Iterasi berstruktur mengurangkan kerumitan penyelenggaraan skrip dan memastikan pemprosesan data deterministik.'
      };
      document.getElementById('styleCopy').textContent = copy[style];
      document.querySelectorAll('.style-btn').forEach(btn => {
        if (btn.textContent.toLowerCase() === style) {
          btn.className = 'style-btn flex-1 py-1.5 rounded-xl bg-primary-container text-on-primary text-[12px] font-semibold transition-all';
        } else {
          btn.className = 'style-btn flex-1 py-1.5 rounded-xl text-secondary text-[12px] font-medium hover:text-on-surface transition-all';
        }
      });
    }

    function runPython() {
      const out = document.getElementById('pyOutput');
      out.textContent = 'Menjalankan main.py...\nMemproses jan.csv -> Selesai\nMemproses feb.csv -> Selesai\nMemproses mac.csv -> Selesai';
      out.style.whiteSpace = 'pre-line';
    }

    function selectAnswer(btn, isCorrect) {
      const fb = document.getElementById('quizFeedback');
      fb.classList.remove('hidden');
      if (isCorrect) {
        btn.classList.add('ring-2', 'ring-tertiary-container', 'bg-surface-container-lowest');
        fb.textContent = 'Tepat! Gelung for mengulang setiap elemen secara teratur.';
        fb.className = 'font-body-sm font-medium text-tertiary';
      } else {
        fb.textContent = 'Cuba lagi. Pilih kata kunci standard Python.';
        fb.className = 'font-body-sm font-medium text-secondary';
      }
    }

    function toggleGuide(show) {
      const el = document.getElementById('spotlightGuide');
      if (show) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  </script>

</body></html>

<!-- CoPED PULSE - Lesson Stage 2: Interactive Lab -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>CoPED PULSE - Lesson Stage 2: Interactive Lab</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'outline-variant': '#c4c5d7',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'tertiary': '#004f35',
            'tertiary-container': '#006948',
            'inverse-surface': '#283044'
          },
          fontFamily: {
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-md-medium': ['DM Sans'],
            'body-sm': ['DM Sans'],
            'label-mono': ['JetBrains Mono'],
            'label-mono-sm': ['JetBrains Mono']
          },
          fontSize: {
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-md-medium': ['15px', { lineHeight: '24px', fontWeight: '500' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }],
            'label-mono': ['13px', { lineHeight: '18px', fontWeight: '500' }],
            'label-mono-sm': ['11px', { lineHeight: '16px', fontWeight: '500' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="e6d4608cdb9ee0c4===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Minimalist Contextual Top Bar -->
  <header class="fixed top-0 w-full z-40 pt-safe bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
    <div class="h-16 px-4 flex items-center justify-between gap-2">
      <button aria-label="Kembali" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface shrink-0" onclick="history.back()">
        <span class="material-symbols-outlined text-[20px]">arrow_back</span>
      </button>
      <div class="flex flex-col items-center min-w-0">
        <span class="font-body-sm font-semibold text-on-surface truncate">1.2 Automasi Skrip Python</span>
        <span class="text-[11px] text-on-surface-variant">Modul 1 · Tahap 2/4</span>
      </div>
      <button aria-label="Panduan Studio" type="button" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-primary shrink-0">
        <span class="material-symbols-outlined text-[20px]">help</span>
      </button>
    </div>
    <div class="w-full h-1 bg-surface-container">
      <div class="w-2/4 h-full bg-primary-container"></div>
    </div>
  </header>

  <main class="flex-1 w-full max-w-md mx-auto pt-20 pb-28 px-4 flex flex-col gap-5">
    <!-- 4-Stage Tab Switcher -->
    <nav aria-label="Tahap Pelajaran" class="grid grid-cols-4 gap-1 p-1 bg-surface-container-low rounded-xl">
      <button type="button" class="py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">Concept</button>
      <button type="button" class="py-2 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm text-center transition-all">Lab</button>
      <button type="button" class="py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">Notes</button>
      <button type="button" class="py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">Quiz</button>
    </nav>

```
<!-- Lab Goal Card -->
<div class="bg-surface-container-low/70 rounded-2xl p-4 flex items-start gap-3">
  <span class="material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5">terminal</span>
  <p class="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
    Uji gelung <code class="font-label-mono text-primary font-semibold">for</code> di bawah untuk memproses tiga fail laporan bulanan secara automatik.
  </p>
</div>

<!-- Python Runner Card -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3">
  <div class="flex items-center justify-between">
    <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Python Runner</h2>
    <span class="font-label-mono-sm text-label-mono-sm text-primary bg-surface-container-low px-2.5 py-1 rounded-full">main.py</span>
  </div>
  <textarea id="pyCode" rows="5" class="w-full rounded-xl bg-inverse-surface text-white font-label-mono text-label-mono p-3.5 outline-none resize-none">files = [&#34;jan.csv&#34;, &#34;feb.csv&#34;, &#34;mac.csv&#34;]
```

for f in files:
print(f"Memproses {f} -> Selesai")</textarea>
<button type="button" onclick="runPython()" class="w-full h-11 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] text-on-primary font-body-sm font-semibold flex items-center justify-center gap-2 transition-all">
<span class="material-symbols-outlined text-[18px]">play_arrow</span>
<span>Jalankan Kod</span>
</button> <div class="flex flex-col gap-1.5">
<span class="text-[11px] font-medium text-on-surface-variant">Output Konsol</span> <div id="pyOutput" class="rounded-xl bg-surface-container-low p-3 font-label-mono-sm text-label-mono-sm text-on-surface leading-relaxed">
Memproses jan.csv -> Selesai<br>Memproses feb.csv -> Selesai<br>Memproses mac.csv -> Selesai </div> </div> </article>

  </main>

  <!-- Sticky Bottom Navigation -->

  <div class="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md px-4 py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
    <div class="max-w-md mx-auto flex items-center justify-between gap-3">
      <button type="button" class="h-11 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm font-medium">
        Sebelum
      </button>
      <button type="button" class="flex-1 h-11 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-body-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
        <span>Ke Tahap Notes</span>
        <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
      </button>
    </div>
  </div>

  <script>
    function runPython() {
      const out = document.getElementById('pyOutput');
      out.textContent = 'Menjalankan main.py...\nMemproses jan.csv -> Selesai\nMemproses feb.csv -> Selesai\nMemproses mac.csv -> Selesai';
      out.style.whiteSpace = 'pre-line';
    }
  </script>

</body></html>

<!-- CoPED PULSE - Lesson Stage 3: Notes & Paper-Scan -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>CoPED PULSE - Lesson Stage 3: Notes &amp; Paper-Scan</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'outline-variant': '#c4c5d7',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'tertiary': '#004f35',
            'tertiary-container': '#006948'
          },
          fontFamily: {
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-md-medium': ['DM Sans'],
            'body-sm': ['DM Sans']
          },
          fontSize: {
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-md-medium': ['15px', { lineHeight: '24px', fontWeight: '500' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="e6d4608cdb9ee0c4===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Minimalist Contextual Top Bar -->
  <header class="fixed top-0 w-full z-40 pt-safe bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
    <div class="h-16 px-4 flex items-center justify-between gap-2">
      <button aria-label="Kembali" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface shrink-0" onclick="history.back()">
        <span class="material-symbols-outlined text-[20px]">arrow_back</span>
      </button>
      <div class="flex flex-col items-center min-w-0">
        <span class="font-body-sm font-semibold text-on-surface truncate">1.2 Automasi Skrip Python</span>
        <span class="text-[11px] text-on-surface-variant">Modul 1 · Tahap 3/4</span>
      </div>
      <button aria-label="Panduan Studio" type="button" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-primary shrink-0">
        <span class="material-symbols-outlined text-[20px]">help</span>
      </button>
    </div>
    <div class="w-full h-1 bg-surface-container">
      <div class="w-3/4 h-full bg-primary-container"></div>
    </div>
  </header>

  <main class="flex-1 w-full max-w-md mx-auto pt-20 pb-28 px-4 flex flex-col gap-5">
    <!-- 4-Stage Tab Switcher -->
    <nav aria-label="Tahap Pelajaran" class="grid grid-cols-4 gap-1 p-1 bg-surface-container-low rounded-xl">
      <button type="button" class="py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">Concept</button>
      <button type="button" class="py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">Lab</button>
      <button type="button" class="py-2 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm text-center transition-all">Notes</button>
      <button type="button" class="py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">Quiz</button>
    </nav>

```
<!-- Key Takeaways Summary -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-2.5">
  <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Ringkasan Utama</h2>
  <ul class="flex flex-col gap-2">
    <li class="flex items-start gap-2 font-body-sm text-body-sm text-on-surface-variant">
      <span class="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">check_circle</span>
      <span>Gelung <strong class="text-on-surface">for</strong> mengulang setiap elemen senarai secara automatik.</span>
    </li>
    <li class="flex items-start gap-2 font-body-sm text-body-sm text-on-surface-variant">
      <span class="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5">check_circle</span>
      <span>Sesuai untuk memproses laporan CSV dan fail pukal.</span>
    </li>
  </ul>
</article>

<!-- Personal Notes & Paper-Scan Card -->
<article class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-3.5">
  <div class="flex items-center justify-between">
    <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Nota &amp; Paper-Scan</h2>
    <span class="text-[11px] font-medium text-tertiary">Disimpan</span>
  </div>
  <textarea rows="4" class="w-full rounded-xl bg-surface-container-low/60 p-3 font-body-sm text-body-sm text-on-surface outline-none focus:ring-2 focus:ring-primary-container/20">Guna for f in files: untuk baca semua fail laporan dalam folder bulanan.</textarea>

  <!-- Paper-Scan Action -->
  <button type="button" class="w-full h-11 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary font-body-sm font-semibold flex items-center justify-center gap-2 transition-colors">
    <span class="material-symbols-outlined text-[18px]">document_scanner</span>
    <span>Imbas Nota Kertas (Paper-Scan)</span>
  </button>
</article>
```

  </main>

  <!-- Sticky Bottom Navigation -->

  <div class="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md px-4 py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
    <div class="max-w-md mx-auto flex items-center justify-between gap-3">
      <button type="button" class="h-11 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm font-medium">
        Sebelum
      </button>
      <button type="button" class="flex-1 h-11 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-body-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
        <span>Ke Tahap Quiz</span>
        <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
      </button>
    </div>
  </div>

</body></html>

<!-- CoPED PULSE - Lesson Stage 4: Quick Quiz -->

<!DOCTYPE html><html class="light" lang="en"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>CoPED PULSE - Lesson Stage 4: Quick Quiz</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&amp;family=DM+Sans:wght@400;500;700&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script id="tailwind-config">
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            'primary-container': '#1d4ed8',
            'primary': '#0037b0',
            'secondary': '#515f74',
            'surface-container-low': '#f2f3ff',
            'surface-container': '#eaedff',
            'surface': '#faf8ff',
            'outline': '#747686',
            'on-surface-variant': '#434655',
            'on-primary': '#ffffff',
            'surface-container-lowest': '#ffffff',
            'on-surface': '#131b2e',
            'tertiary': '#004f35',
            'tertiary-container': '#006948'
          },
          fontFamily: {
            'headline-sm': ['Plus Jakarta Sans'],
            'body-md': ['DM Sans'],
            'body-md-medium': ['DM Sans'],
            'body-sm': ['DM Sans']
          },
          fontSize: {
            'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
            'body-md': ['15px', { lineHeight: '24px', fontWeight: '400' }],
            'body-md-medium': ['15px', { lineHeight: '24px', fontWeight: '500' }],
            'body-sm': ['13px', { lineHeight: '20px', fontWeight: '400' }]
          }
        }
      }
    };
  </script>
  <style data-stitch-css-vh="e6d4608cdb9ee0c4===
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 100dvh); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  ">
    @layer base {
      html, body { width: 100%; margin: 0; padding: 0; }
      body { min-height: max(884px, 884px); overscroll-behavior: none; }
      .pb-safe { padding-bottom: env(safe-area-inset-bottom, 0px); }
      .pt-safe { padding-top: env(safe-area-inset-top, 0px); }
    }
    ::-webkit-scrollbar { display: none; }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Minimalist Contextual Top Bar -->
  <header class="fixed top-0 w-full z-40 pt-safe bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
    <div class="h-16 px-4 flex items-center justify-between gap-2">
      <button aria-label="Kembali" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface shrink-0" onclick="history.back()">
        <span class="material-symbols-outlined text-[20px]">arrow_back</span>
      </button>
      <div class="flex flex-col items-center min-w-0">
        <span class="font-body-sm font-semibold text-on-surface truncate">1.2 Automasi Skrip Python</span>
        <span class="text-[11px] text-on-surface-variant">Modul 1 · Tahap 4/4</span>
      </div>
      <button aria-label="Panduan Studio" type="button" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-primary shrink-0">
        <span class="material-symbols-outlined text-[20px]">help</span>
      </button>
    </div>
    <div class="w-full h-1 bg-surface-container">
      <div class="w-full h-full bg-tertiary-container"></div>
    </div>
  </header>

  <main class="flex-1 w-full max-w-md mx-auto pt-20 pb-28 px-4 flex flex-col gap-5">
    <!-- 4-Stage Tab Switcher -->
    <nav aria-label="Tahap Pelajaran" class="grid grid-cols-4 gap-1 p-1 bg-surface-container-low rounded-xl">
      <button type="button" class="py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">Concept</button>
      <button type="button" class="py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">Lab</button>
      <button type="button" class="py-2 rounded-lg text-secondary font-body-sm font-medium text-center hover:text-on-surface transition-all">Notes</button>
      <button type="button" class="py-2 rounded-lg bg-surface-container-lowest text-primary font-body-sm font-semibold shadow-sm text-center transition-all">Quiz</button>
    </nav>

```
<!-- Quiz Card -->
<article class="bg-surface-container-lowest rounded-2xl p-5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] flex flex-col gap-4">
  <div class="flex items-center justify-between">
    <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Semakan Pantas</h2>
    <span class="text-[12px] font-medium text-on-surface-variant">Soalan 1 / 1</span>
  </div>
  <p class="font-body-md text-body-md text-on-surface leading-relaxed">
    Kata kunci manakah digunakan untuk mengulang setiap item dalam senarai Python?
  </p>

  <!-- Options -->
  <div class="flex flex-col gap-2.5">
    <button type="button" class="w-full p-3.5 rounded-xl bg-emerald-50/70 ring-2 ring-tertiary-container flex items-center justify-between text-left font-body-sm font-semibold text-on-surface transition-all">
      <span>A. for</span>
      <span class="material-symbols-outlined text-[20px] text-tertiary" style="font-variation-settings: &#39;FILL&#39; 1;">check_circle</span>
    </button>
    <button type="button" class="w-full p-3.5 rounded-xl bg-surface-container-low/70 text-left font-body-sm font-medium text-on-surface-variant hover:bg-surface-container transition-all">
      B. repeat
    </button>
    <button type="button" class="w-full p-3.5 rounded-xl bg-surface-container-low/70 text-left font-body-sm font-medium text-on-surface-variant hover:bg-surface-container transition-all">
      C. switch
    </button>
  </div>

  <!-- Verified Feedback Banner -->
  <div class="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3 flex items-start gap-2.5">
    <span class="material-symbols-outlined text-[18px] text-tertiary shrink-0 mt-0.5" style="font-variation-settings: &#39;FILL&#39; 1;">verified</span>
    <p class="font-body-sm text-body-sm text-tertiary font-medium">
      Tepat! Gelung for mengulang setiap elemen dalam senarai secara teratur.
    </p>
  </div>
</article>
```

  </main>

  <!-- Sticky Bottom Navigation -->

  <div class="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md px-4 py-3 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
    <div class="max-w-md mx-auto flex items-center justify-between gap-3">
      <button type="button" class="h-11 px-4 rounded-xl bg-surface-container-low text-on-surface font-body-sm font-medium">
        Sebelum
      </button>
      <button type="button" class="flex-1 h-11 rounded-xl bg-tertiary-container hover:bg-tertiary text-on-primary font-body-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
        <span class="material-symbols-outlined text-[18px]">task_alt</span>
        <span>Selesai Pelajaran</span>
      </button>
    </div>
  </div>

</body></html>

learn interaction

so create new apk
