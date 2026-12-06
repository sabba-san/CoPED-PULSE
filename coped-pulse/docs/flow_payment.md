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

<!-- Course Detail - Purchase & Payment -->

<!DOCTYPE html><html class="light" lang="ms"><head>

  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" name="viewport">
  <title>Course Detail - Purchase &amp; Payment</title>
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
            'tertiary-container': '#006948',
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
  <style data-stitch-css-vh="cfda1d3055c7cfe3===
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
    ::-webkit-scrollbar { display: none; }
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
    ::-webkit-scrollbar { display: none; }
  </style>
</head>
<body class="bg-surface text-on-surface font-body-md min-h-[884px] flex flex-col antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
  <!-- Contextual Top Bar -->
  <header class="fixed top-0 left-0 right-0 z-40 pt-safe bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
    <div class="h-14 max-w-md mx-auto px-4 flex items-center justify-between gap-3">
      <button aria-label="Kembali" type="button" onclick="history.back()" class="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface shrink-0 transition-colors">
        <span class="material-symbols-outlined text-[20px]">arrow_back</span>
      </button>
      <h1 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">Pembayaran Kursus</h1>
      <div class="w-10 h-10 rounded-xl bg-emerald-50/80 border border-emerald-200/80 flex items-center justify-center text-tertiary shrink-0" title="Pembayaran Selamat">
        <span class="material-symbols-outlined text-[18px]" style="font-variation-settings: &#39;FILL&#39; 1;">verified_user</span>
      </div>
    </div>
  </header>

  <main class="flex-1 w-full max-w-md mx-auto pt-[4.5rem] pb-32 px-4 flex flex-col gap-5">
    <!-- Course Order Summary Card -->
    <section class="bg-surface-container-lowest rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-outline-variant/40 flex flex-col gap-3.5">
      <div class="flex items-start justify-between gap-3">
        <div class="flex flex-col gap-1 min-w-0">
          <span class="self-start px-2.5 py-0.5 rounded-full bg-teal-50/80 border border-teal-200/80 text-teal-800 text-[11px] font-semibold">
            Sains Data
          </span>
          <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold leading-snug mt-1">
            Analitik Data &amp; Power BI
          </h2>
          <p class="font-body-sm text-body-sm text-on-surface-variant">
            Prof. Madya Dr. Azman · 3 Modul · 8 Jam
          </p>
        </div>
      </div>

```
  <div class="h-px bg-surface-container-low"></div>

  <!-- Price Breakdown -->
  <div class="flex flex-col gap-2">
    <div class="flex items-center justify-between font-body-sm text-body-sm">
      <span class="text-on-surface-variant">Yuran Kursus</span>
      <span class="text-on-surface font-medium tabular-nums">RM 120.00</span>
    </div>
    <div class="flex items-center justify-between font-body-sm text-body-sm">
      <span class="text-on-surface-variant">Sijil Digital UUM CoPED</span>
      <span class="text-tertiary font-medium">Disertakan</span>
    </div>
    <div class="h-px bg-surface-container-low my-0.5"></div>
    <div class="flex items-center justify-between">
      <span class="font-body-md-medium text-body-md text-on-surface font-semibold">Jumlah Bayaran</span>
      <span id="totalPrice" class="font-headline-sm text-headline-sm text-primary font-bold tabular-nums">RM 120.00</span>
    </div>
  </div>
</section>

<!-- Promo / Voucher Input -->
<section class="bg-surface-container-lowest rounded-2xl p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-outline-variant/40 flex items-center gap-2">
  <span class="material-symbols-outlined text-[20px] text-secondary ml-1 shrink-0">confirmation_number</span>
  <input id="promoInput" type="text" placeholder="Kod promo atau baucar UUM" class="flex-1 min-w-0 bg-transparent font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none">
  <button type="button" onclick="applyPromo()" class="px-3.5 h-9 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary font-body-sm font-semibold shrink-0 transition-colors">
    Guna
  </button>
</section>

<!-- Payment Method Selection -->
<section class="flex flex-col gap-3">
  <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Kaedah Pembayaran</h2>

  <div class="flex flex-col gap-2.5" id="paymentMethods">
    <!-- Option 1: FPX Online Banking (Selected) -->
    <div onclick="selectMethod(&#39;fpx&#39;)" data-method="fpx" class="pay-option rounded-2xl bg-surface-container-lowest border-2 border-primary-container p-4 flex flex-col gap-3 cursor-pointer transition-colors">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]">account_balance</span>
          </div>
          <div class="flex flex-col min-w-0">
            <span class="font-body-md-medium text-body-md text-on-surface font-semibold">FPX Perbankan Dalam Talian</span>
            <span class="font-body-sm text-body-sm text-on-surface-variant truncate">Maybank2u, CIMB Clicks, Bank Islam, RHB</span>
          </div>
        </div>
        <span class="radio-dot w-5 h-5 rounded-full border-2 border-primary-container flex items-center justify-center shrink-0">
          <span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
        </span>
      </div>

      <!-- Quick Bank Chips -->
      <div id="fpxBanks" class="flex flex-wrap gap-2 pt-1">
        <button type="button" onclick="event.stopPropagation(); selectBank(this)" class="bank-chip px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-[12px] font-semibold">Maybank2u</button>
        <button type="button" onclick="event.stopPropagation(); selectBank(this)" class="bank-chip px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface-variant text-[12px] font-medium hover:bg-surface-container">CIMB Clicks</button>
        <button type="button" onclick="event.stopPropagation(); selectBank(this)" class="bank-chip px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface-variant text-[12px] font-medium hover:bg-surface-container">Bank Islam</button>
        <button type="button" onclick="event.stopPropagation(); selectBank(this)" class="bank-chip px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface-variant text-[12px] font-medium hover:bg-surface-container">RHB Now</button>
      </div>
    </div>

    <!-- Option 2: Credit / Debit Card -->
    <div onclick="selectMethod(&#39;card&#39;)" data-method="card" class="pay-option rounded-2xl bg-surface-container-lowest border border-outline-variant/50 p-4 flex flex-col gap-3 cursor-pointer transition-colors">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-surface-container-low text-secondary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]">credit_card</span>
          </div>
          <div class="flex flex-col min-w-0">
            <span class="font-body-md-medium text-body-md text-on-surface font-semibold">Kad Kredit / Debit</span>
            <span class="font-body-sm text-body-sm text-on-surface-variant">Visa · Mastercard</span>
          </div>
        </div>
        <span class="radio-dot w-5 h-5 rounded-full border-2 border-outline-variant flex items-center justify-center shrink-0">
          <span class="w-2.5 h-2.5 rounded-full bg-transparent"></span>
        </span>
      </div>

      <!-- Segmented Card Inputs (Hidden by default) -->
      <div id="cardFields" class="hidden flex-col gap-2.5 pt-1" onclick="event.stopPropagation()">
        <input type="text" placeholder="4532 •••• •••• 8821" class="w-full h-11 px-3.5 rounded-xl bg-surface-container-low/70 font-label-mono-sm text-on-surface placeholder:text-outline outline-none focus:ring-2 focus:ring-primary-container/20">
        <div class="grid grid-cols-2 gap-2.5">
          <input type="text" placeholder="BB / TT" class="h-11 px-3.5 rounded-xl bg-surface-container-low/70 font-label-mono-sm text-on-surface placeholder:text-outline outline-none focus:ring-2 focus:ring-primary-container/20">
          <input type="text" placeholder="CVV" class="h-11 px-3.5 rounded-xl bg-surface-container-low/70 font-label-mono-sm text-on-surface placeholder:text-outline outline-none focus:ring-2 focus:ring-primary-container/20">
        </div>
      </div>
    </div>

    <!-- Option 3: E-Wallet / DuitNow QR -->
    <div onclick="selectMethod(&#39;ewallet&#39;)" data-method="ewallet" class="pay-option rounded-2xl bg-surface-container-lowest border border-outline-variant/50 p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-surface-container-low text-secondary flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]">qr_code_2</span>
        </div>
        <div class="flex flex-col min-w-0">
          <span class="font-body-md-medium text-body-md text-on-surface font-semibold">DuitNow QR / E-Dompet</span>
          <span class="font-body-sm text-body-sm text-on-surface-variant">Touch &#39;n Go eWallet · MAE</span>
        </div>
      </div>
      <span class="radio-dot w-5 h-5 rounded-full border-2 border-outline-variant flex items-center justify-center shrink-0">
        <span class="w-2.5 h-2.5 rounded-full bg-transparent"></span>
      </span>
    </div>
  </div>
</section>
```

  </main>

  <!-- Sticky Bottom Pay CTA -->

  <footer class="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md px-4 pt-3 pb-4 pb-safe shadow-[0_-2px_12px_rgba(0,0,0,0.05)]">
    <div class="max-w-md mx-auto flex flex-col gap-2">
      <p class="text-center font-body-sm text-body-sm text-on-surface-variant flex items-center justify-center gap-1.5">
        <span class="material-symbols-outlined text-[15px] text-tertiary">lock</span>
        <span>Transaksi disulitkan SSL · Akses kursus serta-merta</span>
      </p>
      <button id="payBtn" type="button" onclick="confirmPayment()" class="w-full h-12 rounded-xl bg-primary-container hover:bg-primary active:scale-[0.99] transition-all text-on-primary font-body-md-medium text-body-md font-semibold flex items-center justify-center gap-2">
        <span class="material-symbols-outlined text-[18px]">lock</span>
        <span id="payBtnText">Bayar Sekarang · RM 120.00</span>
      </button>
    </div>
  </footer>

  <!-- Toast Feedback -->

  <div id="toast" class="hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-white font-body-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2 whitespace-nowrap">
    <span class="material-symbols-outlined text-[16px] text-tertiary-fixed">check_circle</span>
    <span id="toastText">Memproses pembayaran...</span>
  </div>

  <script>
    function selectMethod(method) {
      document.querySelectorAll('.pay-option').forEach(opt => {
        const isSelected = opt.dataset.method === method;
        opt.classList.toggle('border-2', isSelected);
        opt.classList.toggle('border-primary-container', isSelected);
        opt.classList.toggle('border', !isSelected);
        opt.classList.toggle('border-outline-variant/50', !isSelected);

        const dotOuter = opt.querySelector('.radio-dot');
        const dotInner = dotOuter.querySelector('span');
        dotOuter.classList.toggle('border-primary-container', isSelected);
        dotOuter.classList.toggle('border-outline-variant', !isSelected);
        dotInner.classList.toggle('bg-primary-container', isSelected);
        dotInner.classList.toggle('bg-transparent', !isSelected);
      });

      document.getElementById('fpxBanks').classList.toggle('hidden', method !== 'fpx');
      document.getElementById('fpxBanks').classList.toggle('flex', method === 'fpx');

      const cardFields = document.getElementById('cardFields');
      cardFields.classList.toggle('hidden', method !== 'card');
      cardFields.classList.toggle('flex', method === 'card');
    }

    function selectBank(btn) {
      document.querySelectorAll('.bank-chip').forEach(b => {
        b.className = 'bank-chip px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface-variant text-[12px] font-medium hover:bg-surface-container';
      });
      btn.className = 'bank-chip px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-[12px] font-semibold';
    }

    function showToast(msg) {
      const t = document.getElementById('toast');
      document.getElementById('toastText').textContent = msg;
      t.classList.remove('hidden');
      setTimeout(() => t.classList.add('hidden'), 2400);
    }

    function applyPromo() {
      const code = document.getElementById('promoInput').value.trim();
      if (!code) {
        showToast('Masukkan kod promo terlebih dahulu');
        return;
      }
      showToast('Kod ' + code.toUpperCase() + ' disahkan!');
    }

    function confirmPayment() {
      showToast('Mengesahkan pembayaran...');
    }
  </script>

</body></html>

<!-- Checkout / Payment Method -->

<!DOCTYPE html><html lang="en"><head>

  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Checkout / Payment Method — CoPED PULSE</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&amp;family=Plus+Jakarta+Sans:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            primary: '#1d4ed8',
            'primary-hover': '#215af8',
            'on-primary': '#ffffff',
            secondary: '#515f74',
            neutral: '#faf8ff',
            accent: '#b7c4ff',
            surface: '#ffffff',
            'on-surface': '#0f172a',
            'on-surface-variant': '#475569',
            'surface-dim': '#f8fafc',
            'surface-container': '#f1f5f9',
            border: '#e2e8f0',
            outline: '#e2e8f0',
            success: '#10b981',
            error: '#ef4444',
          },
          fontFamily: {
            sans: ['"DM Sans"', 'sans-serif'],
            display: ['"Plus Jakarta Sans"', 'sans-serif'],
            headline: ['"Plus Jakarta Sans"', 'sans-serif'],
            title: ['"Plus Jakarta Sans"', 'sans-serif'],
            body: ['"DM Sans"', 'sans-serif'],
            label: ['"DM Sans"', 'sans-serif'],
          },
        },
      },
    };
  </script>
  <style>
    .material-symbols-outlined {
      font-variation-settings: 'FILL' 0, 'wght' 500, 'GRAD' 0, 'opsz' 24;
    }
    body {
      font-family: 'DM Sans', sans-serif;
    }
    h1, h2, h3, .font-display {
      font-family: 'Plus Jakarta Sans', sans-serif;
    }
  </style>
</head>
<body class="bg-neutral dark:bg-slate-950 text-on-surface dark:text-slate-100 antialiased min-h-[884px] flex justify-center" data-stitch-vh="min-h-[884px]===min-h-screen">
  <div class="w-full max-w-md min-h-[884px] flex flex-col relative bg-neutral dark:bg-slate-950" data-stitch-vh="min-h-[884px]===min-h-screen">
    <!-- Sticky Top Bar -->
    <header class="sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-neutral/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/80">
      <div class="flex items-center gap-2">
        <button type="button" onclick="history.back()" aria-label="Go back" class="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30">
          <span class="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>
        <h1 class="font-display text-[17px] font-bold tracking-tight text-slate-900 dark:text-white">
          Payment
        </h1>
      </div>

```
  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
    <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
    Sandbox
  </span>
</header>

<!-- Scrollable Main Content -->
<main class="flex-1 px-4 pt-4 pb-36 space-y-4">
  <!-- Compact Order Summary Card -->
  <section aria-labelledby="order-summary-heading" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p id="order-summary-heading" class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          Order Summary
        </p>
        <h2 class="font-display text-[15px] font-bold leading-snug text-slate-900 dark:text-white">
          Keselamatan Siber &amp; Perlindungan Data Maritim Lanjutan
        </h2>
        <p class="text-[12px] font-medium text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
          <span class="material-symbols-outlined text-[15px] text-primary">verified</span>
          UUM CoPED
        </p>
      </div>
      <div class="text-right shrink-0 pt-4">
        <span class="font-display text-[16px] font-extrabold text-slate-900 dark:text-white tabular-nums">
          RM 150.00
        </span>
      </div>
    </div>

    <!-- Compact Apply Voucher Code Row -->
    <div class="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800">
      <form id="voucher-form" class="flex items-center gap-2" onsubmit="applyVoucher(event)">
        <div class="relative flex-1">
          <span class="material-symbols-outlined text-[17px] text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            confirmation_number
          </span>
          <input id="voucher-input" type="text" placeholder="Apply Voucher Code" aria-label="Apply Voucher Code" class="w-full h-9 pl-9 pr-3 rounded-xl text-[13px] bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors">
        </div>
        <button type="submit" class="h-9 px-3.5 rounded-xl text-[13px] font-semibold text-primary dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200/70 dark:border-blue-800/60 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25 shrink-0">
          Apply
        </button>
      </form>
      <p id="voucher-feedback" class="hidden text-[11px] font-medium mt-1.5"></p>
    </div>
  </section>

  <!-- Payment Method Radio List -->
  <section aria-labelledby="payment-method-heading" class="space-y-2.5">
    <div class="flex items-center justify-between px-0.5">
      <h2 id="payment-method-heading" class="font-display text-[14px] font-bold text-slate-900 dark:text-white">
        Payment Method
      </h2>
      <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
        <span class="material-symbols-outlined text-[14px] text-emerald-600 dark:text-emerald-400">lock</span>
        Encrypted
      </span>
    </div>

    <div id="payment-options" role="radiogroup" aria-label="Payment Methods" class="space-y-2">
      <!-- 1. FPX Online Banking (Expanded by default) -->
      <div data-method="fpx" class="payment-card rounded-2xl bg-white dark:bg-slate-900 border-2 border-primary dark:border-blue-500 shadow-[0_4px_14px_-4px_rgba(29,78,216,0.14)] transition-all overflow-hidden">
        <button type="button" role="radio" aria-checked="true" onclick="selectMethod(&#39;fpx&#39;)" class="w-full p-3 flex items-center gap-3 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary/25">
          <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-primary dark:text-blue-400 flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[21px]">account_balance</span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="font-display text-[14px] font-bold text-slate-900 dark:text-white">
                FPX Online Banking
              </span>
              <span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/70 text-primary dark:text-blue-300">
                Popular
              </span>
            </div>
            <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              Instant transfer from Malaysian banks
            </p>
          </div>
          <div class="radio-dot w-5 h-5 rounded-full border-2 border-primary dark:border-blue-400 flex items-center justify-center shrink-0">
            <div class="w-2.5 h-2.5 rounded-full bg-primary dark:bg-blue-400"></div>
          </div>
        </button>

        <!-- Expanded Bank Chips -->
        <div id="fpx-banks-panel" class="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-slate-800/80">
          <p class="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
            Select your bank
          </p>
          <div class="flex flex-wrap gap-1.5">
            <button type="button" onclick="selectBank(this)" class="bank-chip px-2.5 py-1.5 rounded-lg text-[12px] font-semibold border border-primary bg-blue-50 dark:bg-blue-950/60 text-primary dark:text-blue-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25">
              Maybank2u
            </button>
            <button type="button" onclick="selectBank(this)" class="bank-chip px-2.5 py-1.5 rounded-lg text-[12px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25">
              CIMB Clicks
            </button>
            <button type="button" onclick="selectBank(this)" class="bank-chip px-2.5 py-1.5 rounded-lg text-[12px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25">
              Bank Islam
            </button>
            <button type="button" onclick="selectBank(this)" class="bank-chip px-2.5 py-1.5 rounded-lg text-[12px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25">
              Public Bank
            </button>
            <button type="button" onclick="selectBank(this)" class="bank-chip px-2.5 py-1.5 rounded-lg text-[12px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25">
              RHB
            </button>
            <button type="button" onclick="selectBank(this)" class="bank-chip px-2.5 py-1.5 rounded-lg text-[12px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25">
              Hong Leong
            </button>
          </div>
        </div>
      </div>

      <!-- 2. DuitNow QR -->
      <div data-method="duitnow" class="payment-card rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 transition-all overflow-hidden">
        <button type="button" role="radio" aria-checked="false" onclick="selectMethod(&#39;duitnow&#39;)" class="w-full p-3 flex items-center gap-3 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary/25">
          <div class="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[21px]">qr_code_2</span>
          </div>
          <div class="flex-1 min-w-0">
            <span class="font-display text-[14px] font-bold text-slate-900 dark:text-white block">
              DuitNow QR
            </span>
            <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              Instant QR scan
            </p>
          </div>
          <div class="radio-dot w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center shrink-0">
            <div class="w-2.5 h-2.5 rounded-full bg-primary dark:bg-blue-400 hidden"></div>
          </div>
        </button>
        <div id="duitnow-panel" class="hidden px-3.5 pb-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-3">
          <div class="w-16 h-16 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[36px] text-slate-800 dark:text-slate-200">qr_code_2</span>
          </div>
          <div class="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed">
            <p class="font-semibold text-slate-900 dark:text-white">DuitNow QR Sandbox</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Tap Confirm &amp; Pay to simulate instant QR verification.</p>
          </div>
        </div>
      </div>

      <!-- 3. Debit / Credit Card -->
      <div data-method="card" class="payment-card rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 transition-all overflow-hidden">
        <button type="button" role="radio" aria-checked="false" onclick="selectMethod(&#39;card&#39;)" class="w-full p-3 flex items-center gap-3 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary/25">
          <div class="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[21px]">credit_card</span>
          </div>
          <div class="flex-1 min-w-0">
            <span class="font-display text-[14px] font-bold text-slate-900 dark:text-white block">
              Debit / Credit Card
            </span>
            <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              Visa &amp; Mastercard
            </p>
          </div>
          <div class="radio-dot w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center shrink-0">
            <div class="w-2.5 h-2.5 rounded-full bg-primary dark:bg-blue-400 hidden"></div>
          </div>
        </button>
        <div id="card-panel" class="hidden px-3.5 pb-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          <input type="text" inputmode="numeric" placeholder="Card number (4242 •••• •••• 4242)" aria-label="Card number" class="w-full h-9 px-3 rounded-xl text-[12px] bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
          <div class="grid grid-cols-2 gap-2">
            <input type="text" placeholder="MM / YY" aria-label="Expiry date" class="h-9 px-3 rounded-xl text-[12px] bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
            <input type="text" inputmode="numeric" placeholder="CVV" aria-label="CVV" class="h-9 px-3 rounded-xl text-[12px] bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
          </div>
        </div>
      </div>

      <!-- 4. e-Wallet -->
      <div data-method="ewallet" class="payment-card rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 transition-all overflow-hidden">
        <button type="button" role="radio" aria-checked="false" onclick="selectMethod(&#39;ewallet&#39;)" class="w-full p-3 flex items-center gap-3 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary/25">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[21px]">account_balance_wallet</span>
          </div>
          <div class="flex-1 min-w-0">
            <span class="font-display text-[14px] font-bold text-slate-900 dark:text-white block">
              e-Wallet
            </span>
            <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              Touch &#39;n Go, GrabPay, Boost
            </p>
          </div>
          <div class="radio-dot w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center shrink-0">
            <div class="w-2.5 h-2.5 rounded-full bg-primary dark:bg-blue-400 hidden"></div>
          </div>
        </button>
        <div id="ewallet-panel" class="hidden px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div class="flex flex-wrap gap-1.5">
            <button type="button" onclick="selectWallet(this)" class="wallet-chip px-2.5 py-1.5 rounded-lg text-[12px] font-semibold border border-primary bg-blue-50 dark:bg-blue-950/60 text-primary dark:text-blue-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25">Touch &#39;n Go</button>
            <button type="button" onclick="selectWallet(this)" class="wallet-chip px-2.5 py-1.5 rounded-lg text-[12px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25">GrabPay</button>
            <button type="button" onclick="selectWallet(this)" class="wallet-chip px-2.5 py-1.5 rounded-lg text-[12px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/25">Boost</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</main>

<!-- Sticky Bottom Bar -->
<footer class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 px-4 pt-3 pb-5 shadow-[0_-8px_24px_-8px_rgba(15,23,42,0.08)]">
  <div class="flex items-center justify-between mb-2.5">
    <span class="text-[13px] font-medium text-slate-500 dark:text-slate-400">
      Total
    </span>
    <span id="bottom-total" class="font-display text-[17px] font-extrabold text-slate-900 dark:text-white tabular-nums">
      RM 150.00
    </span>
  </div>
  <button id="confirm-pay-btn" type="button" onclick="handleConfirmPay()" class="w-full h-12 rounded-xl bg-primary hover:bg-primary-hover active:scale-[0.99] text-white font-display text-[15px] font-bold tracking-tight flex items-center justify-center gap-2 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/40">
    <span>Confirm &amp; Pay · RM 150</span>
    <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
  </button>
</footer>
```

  </div>

  <script>
    function selectMethod(method) {
      const cards = document.querySelectorAll('.payment-card');
      const fpxPanel = document.getElementById('fpx-banks-panel');

      cards.forEach((card) => {
        const isSelected = card.dataset.method === method;
        const radioBtn = card.querySelector('[role="radio"]');
        const dotRing = card.querySelector('.radio-dot');
        const dotInner = dotRing.querySelector('div');

        radioBtn.setAttribute('aria-checked', isSelected ? 'true' : 'false');

        if (isSelected) {
          card.classList.remove('border', 'border-slate-200/80', 'dark:border-slate-800');
          card.classList.add('border-2', 'border-primary', 'dark:border-blue-500', 'shadow-[0_4px_14px_-4px_rgba(29,78,216,0.14)]');
          dotRing.classList.remove('border-slate-300', 'dark:border-slate-600');
          dotRing.classList.add('border-primary', 'dark:border-blue-400');
          dotInner.classList.remove('hidden');
        } else {
          card.classList.remove('border-2', 'border-primary', 'dark:border-blue-500', 'shadow-[0_4px_14px_-4px_rgba(29,78,216,0.14)]');
          card.classList.add('border', 'border-slate-200/80', 'dark:border-slate-800');
          dotRing.classList.remove('border-primary', 'dark:border-blue-400');
          dotRing.classList.add('border-slate-300', 'dark:border-slate-600');
          dotInner.classList.add('hidden');
        }
      });

      const panels = {
        fpx: document.getElementById('fpx-banks-panel'),
        duitnow: document.getElementById('duitnow-panel'),
        card: document.getElementById('card-panel'),
        ewallet: document.getElementById('ewallet-panel'),
      };
      Object.entries(panels).forEach(([key, el]) => {
        if (!el) return;
        if (key === method) el.classList.remove('hidden');
        else el.classList.add('hidden');
      });
    }

    function selectWallet(btn) {
      document.querySelectorAll('.wallet-chip').forEach((chip) => {
        chip.classList.remove('border-primary', 'bg-blue-50', 'dark:bg-blue-950/60', 'text-primary', 'dark:text-blue-300', 'font-semibold');
        chip.classList.add('border-slate-200', 'dark:border-slate-700', 'bg-slate-50', 'dark:bg-slate-800/70', 'text-slate-700', 'dark:text-slate-300', 'font-medium');
      });
      btn.classList.remove('border-slate-200', 'dark:border-slate-700', 'bg-slate-50', 'dark:bg-slate-800/70', 'text-slate-700', 'dark:text-slate-300', 'font-medium');
      btn.classList.add('border-primary', 'bg-blue-50', 'dark:bg-blue-950/60', 'text-primary', 'dark:text-blue-300', 'font-semibold');
    }

    function selectBank(btn) {
      document.querySelectorAll('.bank-chip').forEach((chip) => {
        chip.classList.remove('border-primary', 'bg-blue-50', 'dark:bg-blue-950/60', 'text-primary', 'dark:text-blue-300', 'font-semibold');
        chip.classList.add('border-slate-200', 'dark:border-slate-700', 'bg-slate-50', 'dark:bg-slate-800/70', 'text-slate-700', 'dark:text-slate-300', 'font-medium');
      });
      btn.classList.remove('border-slate-200', 'dark:border-slate-700', 'bg-slate-50', 'dark:bg-slate-800/70', 'text-slate-700', 'dark:text-slate-300', 'font-medium');
      btn.classList.add('border-primary', 'bg-blue-50', 'dark:bg-blue-950/60', 'text-primary', 'dark:text-blue-300', 'font-semibold');
    }

    function applyVoucher(e) {
      e.preventDefault();
      const input = document.getElementById('voucher-input');
      const feedback = document.getElementById('voucher-feedback');
      const code = input.value.trim();

      feedback.classList.remove('hidden', 'text-emerald-600', 'dark:text-emerald-400', 'text-rose-600', 'dark:text-rose-400');
      if (!code) {
        feedback.textContent = 'Enter a voucher code to apply.';
        feedback.classList.add('text-rose-600', 'dark:text-rose-400');
      } else {
        feedback.textContent = 'Sandbox mode: voucher "' + code.toUpperCase() + '" validated.';
        feedback.classList.add('text-emerald-600', 'dark:text-emerald-400');
      }
    }

    function handleConfirmPay() {
      const btn = document.getElementById('confirm-pay-btn');
      btn.disabled = true;
      btn.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin">progress_activity</span><span>Processing Payment...</span>';
      setTimeout(() => {
        window.location.href = '../course-enroll-success/CourseEnrollSuccess.html';
      }, 900);
    }
  </script>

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
