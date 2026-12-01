import os

html = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Home Keepr - Trusted house help in 15 minutes</title>
    <meta name="description" content="Trusted house help in 15 minutes. Vetted, background-checked house help delivered in minutes across cities.">
    <link rel="icon" type="image/png" href="/brand/Logo.png">
    <!-- Google Fonts: Urbanist (700, 800) and Lexend (400, 500, 600) with display=swap -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&family=Urbanist:wght@700;800&display=swap" rel="stylesheet">
    <!-- Compiled Clean Tailwind CSS -->
    <link rel="stylesheet" href="/css/style.css">
</head>
<body class="bg-white text-[#333333] antialiased">

    <!-- Mobile Drawer Navigation -->
    <div id="mobileNav" class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm hidden">
        <div class="fixed inset-y-0 right-0 w-full max-w-xs bg-white p-6 shadow-2xl flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between pb-6 border-b border-[#e5e7eb]">
                    <img src="/brand/Logo.png" alt="Home Keepr" class="h-8 w-auto object-contain">
                    <button id="closeMobileNav" class="p-2 text-gray-500 hover:text-black" aria-label="Close menu">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
                <div class="py-6 space-y-4">
                    <a href="#why-us" class="mobile-nav-link block text-lg font-semibold text-[#111827] hover:text-[#D52A63]">Our Promise</a>
                    <a href="#services" class="mobile-nav-link block text-lg font-semibold text-[#111827] hover:text-[#D52A63]">Services (20 Services)</a>
                    <a href="#societies-list" class="mobile-nav-link block text-lg font-semibold text-[#111827] hover:text-[#D52A63]">Societies</a>
                    <a href="#how-it-works" class="mobile-nav-link block text-lg font-semibold text-[#111827] hover:text-[#D52A63]">Book a Service</a>
                    <a href="#faqs" class="mobile-nav-link block text-lg font-semibold text-[#111827] hover:text-[#D52A63]">FAQs</a>
                </div>
            </div>
            <div class="pt-6 border-t border-[#e5e7eb] space-y-3">
                <div id="mobileAuthSlot">
                    <a href="/api/auth/google?returnTo=/" class="w-full btn-outline py-2.5 text-sm font-semibold flex items-center justify-center gap-2">
                        <span>Sign in with Google</span>
                    </a>
                </div>
                <button type="button" class="w-full btn-primary py-3 font-bold" onclick="window.openBookingWithService()">
                    Book Service Now
                </button>
            </div>
        </div>
    </div>

    <!-- HEADER: Exact Pronto Screenshot Alignment (Logo left, Nav options right, NO 11 cities live, NO Book in 15m) -->
    <header class="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e5e7eb]">
        <div class="mx-auto max-w-7xl px-5 md:px-8 h-16 md:h-[72px] flex items-center justify-between">
            <!-- Logo on left -->
            <a class="flex items-center shrink-0" aria-label="Home Keepr home" href="/">
                <img alt="Home Keepr" src="/brand/Logo.png" class="h-8 md:h-10 w-auto object-contain" />
            </a>

            <!-- Nav Links placed on the right, matching Pronto layout -->
            <nav class="hidden lg:flex items-center gap-7 h-full">
                <a class="text-[15px] font-medium text-[#1f2937] hover:text-[#D52A63] transition-colors" href="#why-us">
                    Our Promise
                </a>

                <!-- Services Dropdown with Pronto WebP Thumbnails -->
                <div class="relative group">
                    <button type="button" class="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1f2937] hover:text-[#D52A63] transition-colors h-[72px]">
                        Services
                        <svg class="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    <div class="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-opacity duration-150 absolute right-0 top-full pt-2 pointer-events-none group-hover:pointer-events-auto z-50">
                        <div class="w-[640px] bg-white rounded-2xl shadow-2xl border border-[#e5e7eb] p-4 text-left">
                            <div class="grid grid-cols-2 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
                                <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#f9fafb] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Hourly bookings')">
                                    <div class="shrink-0 w-10 h-10 rounded-lg bg-[#f3f4f6] overflow-hidden flex items-center justify-center p-1.5">
                                        <img src="/icons/hourly-bookings.webp" alt="Hourly bookings" class="w-full h-full object-contain">
                                    </div>
                                    <div class="min-w-0">
                                        <p class="text-sm font-semibold text-[#111827] truncate">Hourly bookings</p>
                                        <p class="text-xs text-gray-500">Flexible 30m - 3h slots</p>
                                    </div>
                                </a>
                                <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#f9fafb] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Utensils')">
                                    <div class="shrink-0 w-10 h-10 rounded-lg bg-[#f3f4f6] overflow-hidden flex items-center justify-center p-1.5">
                                        <img src="/icons/utensils.webp" alt="Utensils" class="w-full h-full object-contain">
                                    </div>
                                    <div class="min-w-0">
                                        <p class="text-sm font-semibold text-[#111827] truncate">Utensils</p>
                                        <p class="text-xs text-gray-500">Dishes &amp; sink cleaning</p>
                                    </div>
                                </a>
                                <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#f9fafb] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Bathroom Cleaning')">
                                    <div class="shrink-0 w-10 h-10 rounded-lg bg-[#f3f4f6] overflow-hidden flex items-center justify-center p-1.5">
                                        <img src="/icons/bathroom-surface-cleaning.webp" alt="Bathroom Cleaning" class="w-full h-full object-contain">
                                    </div>
                                    <div class="min-w-0">
                                        <p class="text-sm font-semibold text-[#111827] truncate">Bathroom Cleaning</p>
                                        <p class="text-xs text-gray-500">Tiles, toilet &amp; mirror</p>
                                    </div>
                                </a>
                                <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#f9fafb] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Sweeping &amp; Mopping')">
                                    <div class="shrink-0 w-10 h-10 rounded-lg bg-[#f3f4f6] overflow-hidden flex items-center justify-center p-1.5">
                                        <img src="/icons/sweeping-mopping.webp" alt="Sweeping &amp; Mopping" class="w-full h-full object-contain">
                                    </div>
                                    <div class="min-w-0">
                                        <p class="text-sm font-semibold text-[#111827] truncate">Sweeping &amp; Mopping</p>
                                        <p class="text-xs text-gray-500">Floor broom &amp; wet mop</p>
                                    </div>
                                </a>
                                <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#f9fafb] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Kitchen Prep')">
                                    <div class="shrink-0 w-10 h-10 rounded-lg bg-[#f3f4f6] overflow-hidden flex items-center justify-center p-1.5">
                                        <img src="/icons/kitchen-prep.webp" alt="Kitchen Prep" class="w-full h-full object-contain">
                                    </div>
                                    <div class="min-w-0">
                                        <p class="text-sm font-semibold text-[#111827] truncate">Kitchen Prep</p>
                                        <p class="text-xs text-gray-500">Chopping &amp; marination</p>
                                    </div>
                                </a>
                                <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#f9fafb] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Dusting &amp; Wiping')">
                                    <div class="shrink-0 w-10 h-10 rounded-lg bg-[#f3f4f6] overflow-hidden flex items-center justify-center p-1.5">
                                        <img src="/icons/dusting.webp" alt="Dusting &amp; Wiping" class="w-full h-full object-contain">
                                    </div>
                                    <div class="min-w-0">
                                        <p class="text-sm font-semibold text-[#111827] truncate">Dusting &amp; Wiping</p>
                                        <p class="text-xs text-gray-500">Furniture, TV &amp; shelves</p>
                                    </div>
                                </a>
                            </div>
                            <div class="mt-3 pt-3 border-t border-[#e5e7eb] flex items-center justify-between text-xs">
                                <span class="text-gray-500">20 household services available</span>
                                <a href="#services" class="font-semibold text-[#D52A63] hover:underline">View all 20 services →</a>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Societies Dropdown -->
                <div class="relative group" id="societies">
                    <button type="button" class="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1f2937] hover:text-[#D52A63] transition-colors h-[72px]">
                        Societies
                        <svg class="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    <div class="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-opacity duration-150 absolute right-0 top-full pt-2 pointer-events-none group-hover:pointer-events-auto z-50">
                        <div class="w-[460px] bg-white rounded-2xl shadow-2xl border border-[#e5e7eb] p-4 text-left">
                            <div class="grid grid-cols-2 sm:grid-cols-3 gap-1 text-sm font-normal text-gray-700 max-h-[340px] overflow-y-auto">
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">DHA Lahore</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Bahria Town</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Canal Garden</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Gulberg</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Model Town</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Johar Town</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Wapda Town</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Valencia Town</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Lake City</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Askari 10 &amp; 11</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Cavalry Ground</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Garden Town</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Faisal Town</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">EME Society</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Paragon City</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">State Life</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">LDA Avenue</a>
                                <a href="#societies-list" class="px-3 py-2 rounded-lg hover:bg-[#f9fafb] hover:text-[#D52A63] transition-colors">Pak Arab</a>
                            </div>
                            <div class="mt-3 pt-3 border-t border-[#e5e7eb] flex items-center justify-between text-xs">
                                <span class="font-medium text-[#D52A63]">Serving major societies in Lahore</span>
                                <a href="#societies-list" class="text-gray-500 hover:text-[#111827]">View all →</a>
                            </div>
                        </div>
                    </div>
                </div>

                <a class="text-[15px] font-medium text-[#1f2937] hover:text-[#D52A63] transition-colors" href="#how-it-works">
                    Book a Service
                </a>
                <a class="text-[15px] font-medium text-[#1f2937] hover:text-[#D52A63] transition-colors" href="#faqs">
                    FAQs
                </a>
                <div id="authHeaderSlot" class="flex items-center gap-2 pl-2 border-l border-[#e5e7eb]">
                    <a href="/api/auth/google?returnTo=/" class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#e5e7eb] bg-white hover:border-[#D52A63] text-[13px] font-semibold text-[#111827] transition-colors">
                        <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.21 24 12 24Z"/><path fill="#FBBC05" d="M5.03 14.02c-.25-.73-.39-1.52-.39-2.32s.14-1.59.39-2.32V6.24H1.03C.37 7.55 0 9.03 0 11.7s.37 4.15 1.03 5.46l4-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 7.04l4 3.14c.98-2.94 3.73-5.43 6.97-5.43Z"/></svg>
                        <span>Sign in</span>
                    </a>
                </div>
            </nav>

            <!-- Mobile Hamburger Toggle (hidden on desktop) -->
            <button id="mobileMenuBtn" type="button" aria-label="Open menu" class="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#111827] hover:bg-gray-100 transition-colors">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
        </div>
    </header>

    <!-- HERO SECTION: Exactly matching Pronto Screenshot -->
    <section class="relative pt-6 md:pt-8 pb-0 overflow-hidden bg-white">
        <!-- Soft decorative dot pattern -->
        <div class="hero-dots-pattern" aria-hidden="true"></div>

        <div class="mx-auto w-full max-w-7xl px-5 md:px-8">
            <div class="grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
                <!-- Left column -->
                <div class="text-left pt-2 pb-6 md:pb-8 z-10">
                    <!-- Badge -->
                    <div class="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e5e7eb] bg-white/90 px-3 py-1.5 shadow-sm backdrop-blur-sm">
                        <span class="w-2 h-2 rounded-full bg-[#D52A63]"></span>
                        <span class="text-xs font-semibold tracking-wide text-gray-700">Trusted by 500+ homes.</span>
                    </div>

                    <!-- H1 Heading: "in 15 minutes!" styled with exact pink colour code #D52A63 -->
                    <h1 class="hero-heading">
                        <span class="inline-block text-[#111827]">Trusted house help</span><br/>
                        <span class="inline-block text-[#D52A63]">in 15 minutes!</span>
                    </h1>

                    <!-- Subtext -->
                    <p class="hero-subtext mt-3">
                        Your home, professionally cleaned - exactly when you need it.
                    </p>

                    <!-- Request locality link -->
                    <div class="mt-5">
                        <a href="javascript:void(0)" onclick="window.openLocalityModal()" class="group inline-flex items-center gap-1.5 font-semibold text-sm text-[#D52A63] underline-offset-4 hover:underline">
                            Request Home Keepr in your locality
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="transition-transform duration-150 ease-out group-hover:translate-x-0.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                        </a>
                    </div>
                </div>

                <!-- Right column: Project Character.png positioned exactly like female character in Pronto with bottom fade -->
                <div class="w-full flex items-end justify-center lg:justify-end z-10 self-end">
                    <img src="/brand/Character.png" alt="Home Keepr Professional" class="w-full max-w-[360px] lg:max-w-[420px] max-h-[580px] h-auto object-contain drop-shadow-xl" style="-webkit-mask-image: linear-gradient(to bottom, black 0%, black 75%, transparent 100%); mask-image: linear-gradient(to bottom, black 0%, black 75%, transparent 100%);" />
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 2: FEATURED IN (All Enhanced Society Logos — Continuous 4-Logo Reveal Strip) -->
    <section class="py-12 border-y border-[#e5e7eb] bg-[#f9fafb]">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8 text-center">
            <span class="inline-flex items-center px-4 py-1.5 text-xs md:text-sm font-bold text-white bg-[#D52A63] border border-[#a8194a] rounded-full shadow-[0_3px_0_0_#9a1442,0_4px_8px_rgba(213,42,99,0.35)] tracking-wide mb-8">Featured in</span>
            <div id="featuredViewport" class="featured-viewport">
                <div id="featuredTrack" class="featured-track">
                    <div class="featured-logo-card">
                        <img src="/brand/bahria-town.png" alt="Bahria Town">
                    </div>
                    <div class="featured-logo-card">
                        <img src="/brand/dha-lahore.png" alt="DHA Lahore">
                    </div>
                    <div class="featured-logo-card">
                        <img src="/brand/societies/faisal-town.png" alt="Faisal Town Phase II">
                    </div>
                    <div class="featured-logo-card">
                        <img src="/brand/societies/model-town.png" alt="Model Town Society">
                    </div>
                    <div class="featured-logo-card">
                        <img src="/brand/societies/lda-avenue.png" alt="LDA Avenue 1">
                    </div>
                    <div class="featured-logo-card">
                        <img src="/brand/societies/paragon-city.png" alt="Paragon City">
                    </div>
                    <div class="featured-logo-card">
                        <img src="/brand/societies/gulberg.png" alt="Gulberg">
                    </div>
                    <div class="featured-logo-card">
                        <img src="/brand/societies/wapda-town.png" alt="Wapda Town">
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 3: OUR PROMISE (Stats & Trust) -->
    <section id="why-us" class="py-16 md:py-24 bg-[#f9fafb] border-b border-[#e5e7eb]">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8">
            <div class="max-w-2xl mb-10">
                <span class="inline-flex items-center px-4 py-1.5 text-xs md:text-sm font-bold text-white bg-[#D52A63] border border-[#a8194a] rounded-full shadow-[0_3px_0_0_#9a1442,0_4px_8px_rgba(213,42,99,0.35)] tracking-wide mb-4">Our Promise</span>
                <h2 class="text-3xl md:text-4xl font-extrabold text-[#111827]">No more planning around your house help.</h2>
                <p class="mt-4 text-lg text-gray-600 max-w-xl">Our team of verified Home Keepr Professionals are always on time.</p>
            </div>

            <!-- 3 Stat Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
                <div class="bg-white rounded-2xl p-6 border border-[#e5e7eb] shadow-sm flex items-start gap-4">
                    <div class="w-12 h-12 rounded-xl bg-[#D52A63]/10 flex items-center justify-center text-[#D52A63] text-xl shrink-0">🏠</div>
                    <div>
                        <p class="text-3xl font-extrabold text-[#111827]">500<span class="text-[#D52A63]">+</span></p>
                        <p class="text-sm text-gray-600 mt-1">Homes that trust us</p>
                    </div>
                </div>
                <div class="bg-white rounded-2xl p-6 border border-[#e5e7eb] shadow-sm flex items-start gap-4">
                    <div class="w-12 h-12 rounded-xl bg-[#2AB9D5]/10 flex items-center justify-center text-[#2AB9D5] text-xl shrink-0">⏱️</div>
                    <div>
                        <p class="text-3xl font-extrabold text-[#111827]">1,000<span class="text-[#D52A63]">+</span></p>
                        <p class="text-sm text-gray-600 mt-1">Hours saved</p>
                    </div>
                </div>
                <div class="bg-white rounded-2xl p-6 border border-[#e5e7eb] shadow-sm flex items-start gap-4">
                    <div class="w-12 h-12 rounded-xl bg-[#D52A63]/10 flex items-center justify-center text-[#D52A63] text-xl shrink-0">👩‍💼</div>
                    <div>
                        <p class="text-3xl font-extrabold text-[#111827]">25<span class="text-[#D52A63]">+</span></p>
                        <p class="text-sm text-gray-600 mt-1">Verified Professionals</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 4: OUR SERVICES (Exact 20 WebP Icons & Grid) -->
    <section id="services" class="py-16 md:py-24 bg-white">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8">
            <div class="max-w-2xl mb-12">
                <span class="inline-flex items-center px-4 py-1.5 text-xs md:text-sm font-bold text-white bg-[#D52A63] border border-[#a8194a] rounded-full shadow-[0_3px_0_0_#9a1442,0_4px_8px_rgba(213,42,99,0.35)] tracking-wide mb-4">Our Services</span>
                <h2 class="text-3xl md:text-4xl font-extrabold text-[#111827]">Book trusted house help.</h2>
                <p class="mt-4 text-lg text-gray-600">From hourly bookings to express cleans to daily upkeep, Home Keepr’s got you covered. 20 services, transparent flat pricing.</p>
            </div>

            <!-- 20 Services Grid -->
            <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
                <div class="service-card group" onclick="window.openBookingWithService('Hourly bookings')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/hourly-bookings.webp" alt="Hourly bookings" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Hourly bookings</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Bathroom Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/bathroom-surface-cleaning.webp" alt="Bathroom Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Bathroom Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Fridge Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/fridge-surface-cleaning.webp" alt="Fridge Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Fridge Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Packing or Unpacking')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/packing-unpacking.webp" alt="Packing or Unpacking" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Packing or Unpacking</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Utensils')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/utensils.webp" alt="Utensils" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Utensils</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Kitchen Prep')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/kitchen-prep.webp" alt="Kitchen Prep" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Kitchen Prep</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Dusting & Wiping')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/dusting.webp" alt="Dusting & Wiping" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Dusting &amp; Wiping</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Sweeping & Mopping')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/sweeping-mopping.webp" alt="Sweeping & Mopping" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Sweeping &amp; Mopping</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Pre-Party Express Clean')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/pre-party-express-clean.webp" alt="Pre-Party Express Clean" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Pre-Party Express Clean</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Complete Wardrobe Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/complete-wardrobe-cleaning.webp" alt="Complete Wardrobe Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Complete Wardrobe Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('After-Party Express Clean')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/after-party-express-clean.webp" alt="After-Party Express Clean" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">After-Party Express Clean</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Ironing & Folding')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/ironing-folding.webp" alt="Ironing & Folding" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Ironing &amp; Folding</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Window Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/window.webp" alt="Window Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Window Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Laundry')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/laundry.webp" alt="Laundry" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Laundry</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Kitchen Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/kitchen-cleaning.webp" alt="Kitchen Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Kitchen Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Balcony Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/balcony.webp" alt="Balcony Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Balcony Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Fan Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/fan-cleaning.webp" alt="Fan Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Fan Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Kitchen Cabinet Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/kitchen-cabinet-cleaning.webp" alt="Kitchen Cabinet Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Kitchen Cabinet Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Plant Care')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/plant-care.webp" alt="Plant Care" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Plant Care</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Car Surface Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/car-surface-cleaning.webp" alt="Car Surface Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#111827] leading-tight">Car Surface Cleaning</h3>
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 5: HOW IT WORKS (3D Service Showcase Ring) -->
    <section id="how-it-works" class="hk-stage" aria-label="Home Keepr services showcase">
        <div class="hk-bg" aria-hidden="true"></div>

        <div class="hk-canvas" id="hkCanvas">
            <div class="hk-stack">
                <!-- Centered Display Headline & Subtext (Urbanist + Lexend, Locked Palette) -->
                <h2 class="hk-h1 l1" id="hkH1a">BOOK TRUSTED HELP</h2>
                <h2 class="hk-h1 l2" id="hkH1b">IN 15 MINUTES</h2>
                <p class="hk-sub s1" id="hkSub1"><b>20 vetted home services</b> delivered across Lahore.</p>

                <!-- Locked Primary CTA Button -->
                <a href="javascript:void(0)" onclick="window.openBookingWithService()" class="btn-primary hk-cta2" id="hkCta2">
                    Book a service
                </a>
            </div>

            <!-- 3D Perspective Ring Carousel (20 Service Pictures & Names Only) -->
            <div class="hk-showcase" id="hkShowcase">
                <div class="hk-ring" id="hkRing"></div>
            </div>
        </div>
    </section>

    <!-- SECTION 6: OUR TESTIMONIALS (16 Pakistani Reviews, Lahore, Side-Wise Swipe Carousel) -->
    <section id="reviews" class="py-16 md:py-24 bg-[#f9fafb] border-b border-[#e5e7eb]">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
                <div class="max-w-2xl">
                    <span class="inline-flex items-center px-4 py-1.5 text-xs md:text-sm font-bold text-white bg-[#D52A63] border border-[#a8194a] rounded-full shadow-[0_3px_0_0_#9a1442,0_4px_8px_rgba(213,42,99,0.35)] tracking-wide mb-4">Our Testimonials</span>
                    <h2 class="text-3xl md:text-4xl font-extrabold text-[#111827]">Loved by Home Keepr homes.</h2>
                    <p class="mt-4 text-lg text-gray-600">Real reviews from real homes across Lahore.</p>
                </div>

                <!-- Side-Wise Swap Controls -->
                <div class="flex items-center gap-3 shrink-0">
                    <span id="reviewsCounter" class="text-xs font-medium text-gray-500 mr-1">1 / 4</span>
                    <button id="reviewsPrev" type="button" class="review-nav-btn" aria-label="Previous reviews">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                    </button>
                    <button id="reviewsNext" type="button" class="review-nav-btn" aria-label="Next reviews">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </button>
                </div>
            </div>

            <div id="reviewsTrack" class="reviews-slider" aria-label="Customer testimonials carousel">
                <!-- 1 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“I’d say it was great value for money. The urgency was handled well, without compromising quality. Really satisfied with the experience.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 text-[#D52A63] font-bold text-sm flex items-center justify-center shrink-0">A</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Ayesha Khan</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 2 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“The service was simple and effective. It met my expectations without any hassle. Good overall experience.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] font-bold text-sm flex items-center justify-center shrink-0">F</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Fatima Tariq</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 3 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Great work, my home was left spotless and fresh. The cleaning was thorough, and I appreciated the attention to detail. I’ll recommend it.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 text-[#D52A63] font-bold text-sm flex items-center justify-center shrink-0">B</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Bilal Ahmed</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 4 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“The services have definitely improved from the first time. Preferences are kept as top priority. Thank you for making our lives easier!”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] font-bold text-sm flex items-center justify-center shrink-0">Z</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Zainab Malik</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 5 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Seamless experience from booking to completion. The staff was courteous, punctual, and did a fantastic job.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 text-[#D52A63] font-bold text-sm flex items-center justify-center shrink-0">S</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Sana Sheikh</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 6 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Really liked your service, it was smooth, efficient, and just what I needed. Would definitely recommend to others.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] font-bold text-sm flex items-center justify-center shrink-0">U</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Usman Javed</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 7 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Absolutely excellent service! The team was prompt and professional throughout. Would love to use it again.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 text-[#D52A63] font-bold text-sm flex items-center justify-center shrink-0">M</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Maryam Noor</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 8 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Really impressive compared to other platforms. The service was reliable and professional. Communication was clear and fast!”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] font-bold text-sm flex items-center justify-center shrink-0">H</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Hina Siddiqui</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 9 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Booked an instant 1-hour slot before guests arrived and the helper reached right on time. Kitchen and lounge were spotless.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 text-[#D52A63] font-bold text-sm flex items-center justify-center shrink-0">H</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Hamza Raza</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 10 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Having verified professionals gives huge peace of mind for our family. The uniform and punctuality really stand out.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] font-bold text-sm flex items-center justify-center shrink-0">A</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Amna Farooq</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 11 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Stacking dishes, dusting, and ironing in a single hourly booking saved me an entire Sunday. Very fair pricing.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 text-[#D52A63] font-bold text-sm flex items-center justify-center shrink-0">S</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Saad Mahmood</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 12 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Used Home Keepr for fridge and kitchen cabinet cleaning. Everything was organized neatly and zero mess was left behind.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] font-bold text-sm flex items-center justify-center shrink-0">M</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Mahnoor Ali</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 13 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Our regular house help was on leave for a week and Home Keepr filled the gap effortlessly. Will keep using weekly.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 text-[#D52A63] font-bold text-sm flex items-center justify-center shrink-0">T</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Tariq Mehmood</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 14 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Super easy booking flow and very respectful staff. The bathroom and window cleaning exceeded my expectations.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] font-bold text-sm flex items-center justify-center shrink-0">N</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Nida Kamran</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 15 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Arrived in 14 minutes flat! Really helpful for working professionals who need reliable upkeep on short notice.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 text-[#D52A63] font-bold text-sm flex items-center justify-center shrink-0">O</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Omar Farhan</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
                <!-- 16 -->
                <article class="review-slide bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                        <div class="flex items-center text-[#D52A63] mb-3 text-sm">★★★★★</div>
                        <p class="text-sm text-gray-700 leading-relaxed mb-5">“Clean, polite, and thorough every single time. Easily the most dependable home care service in Lahore.”</p>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] font-bold text-sm flex items-center justify-center shrink-0">R</div>
                        <div><p class="text-sm font-semibold text-[#111827]">Rabia Asif</p><p class="text-xs text-gray-500">Lahore</p></div>
                    </div>
                </article>
            </div>

            <!-- Pagination Dots -->
            <div id="reviewsDots" class="mt-6 flex items-center justify-center gap-2"></div>
        </div>
    </section>

    <!-- SECTION 7: FAQS (Exact Pronto FAQs with Interactive Accordion) -->
    <section id="faqs" class="py-16 md:py-24 border-b border-[#e5e7eb] bg-white">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8">
            <div class="max-w-2xl mb-12">
                <span class="inline-flex items-center px-4 py-1.5 text-xs md:text-sm font-bold text-white bg-[#D52A63] border border-[#a8194a] rounded-full shadow-[0_3px_0_0_#9a1442,0_4px_8px_rgba(213,42,99,0.35)] tracking-wide mb-4">FAQ</span>
                <h2 class="text-3xl md:text-4xl font-extrabold text-[#111827]">Frequently Asked Questions</h2>
                <p class="mt-4 text-lg text-gray-600">Everything you need to know about Home Keepr.</p>
            </div>

            <div class="max-w-3xl divide-y divide-[#e5e7eb]">
                <div class="faq-item py-1">
                    <button type="button" class="faq-button">
                        <span>What is Home Keepr?</span>
                        <span class="faq-icon text-2xl font-light leading-none">+</span>
                    </button>
                    <div class="faq-content">
                        Home Keepr is an on-demand, instant house help platform. You can book background-verified professionals for hourly chores (30 minutes to 3 hours) such as dishes, sweeping, kitchen prep, and ironing without monthly contracts.
                    </div>
                </div>
                <div class="faq-item py-1">
                    <button type="button" class="faq-button">
                        <span>Are Home Keepr Professionals background-verified?</span>
                        <span class="faq-icon text-2xl font-light leading-none">+</span>
                    </button>
                    <div class="faq-content">
                        Yes. Every single professional undergoes strict biometric identity verification, police verification, and rigorous training before being onboarded.
                    </div>
                </div>
                <div class="faq-item py-1">
                    <button type="button" class="faq-button">
                        <span>How quickly can a professional reach my home?</span>
                        <span class="faq-icon text-2xl font-light leading-none">+</span>
                    </button>
                    <div class="faq-content">
                        In active service clusters across all live areas, a Home Keepr Pro typically arrives at your doorstep within 15 minutes of instant booking.
                    </div>
                </div>
                <div class="faq-item py-1">
                    <button type="button" class="faq-button">
                        <span>Can I stack multiple chores into one booking?</span>
                        <span class="faq-icon text-2xl font-light leading-none">+</span>
                    </button>
                    <div class="faq-content">
                        Yes! With Task Stacking, you can select any combination of chores (e.g. washing dishes, sweeping &amp; mopping, and vegetable prep) within your booked time block at no additional charge.
                    </div>
                </div>
                <div class="faq-item py-1">
                    <button type="button" class="faq-button">
                        <span>What payment methods are supported?</span>
                        <span class="faq-icon text-2xl font-light leading-none">+</span>
                    </button>
                    <div class="faq-content">
                        We support Cash on Delivery, digital payments, cards, and mobile checkout right from the app or doorstep payment.
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- FOOTER -->
    <footer class="bg-[#111827] text-white">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8 py-16 md:py-20">
            <div class="grid grid-cols-2 md:grid-cols-5 gap-10 md:gap-8">
                <!-- Col 1 -->
                <div class="col-span-2 md:col-span-1">
                    <a class="inline-flex items-center" aria-label="Home Keepr home" href="/">
                        <img alt="Home Keepr" src="/brand/Logo.png" class="h-9 w-auto object-contain brightness-0 invert" />
                    </a>
                    <p class="mt-5 text-sm text-gray-400 leading-relaxed">
                        Feel free to reach us at:
                    </p>
                    <a href="mailto:help@homekeepr.com" class="text-sm font-semibold text-[#2AB9D5] hover:underline block mt-1">help@homekeepr.com</a>
                    <p class="mt-4 text-sm text-gray-400">Careers:</p>
                    <a href="mailto:careers@homekeepr.com" class="text-sm font-semibold text-[#2AB9D5] hover:underline block mt-1">careers@homekeepr.com</a>
                </div>

                <!-- Col 2: Support -->
                <div>
                    <h4 class="text-xs font-bold text-gray-300 uppercase tracking-widest mb-4">Support</h4>
                    <ul class="space-y-2.5 text-sm text-gray-400">
                        <li><a href="#faqs" class="hover:text-[#D52A63] transition-colors">Contact Us</a></li>
                        <li><a href="#faqs" class="hover:text-[#D52A63] transition-colors">Blog</a></li>
                        <li><a href="#faqs" class="hover:text-[#D52A63] transition-colors">Frequently Asked Questions</a></li>
                        <li><a href="#faqs" class="hover:text-[#D52A63] transition-colors">Delete Account</a></li>
                    </ul>
                </div>

                <!-- Col 3: Company -->
                <div>
                    <h4 class="text-xs font-bold text-gray-300 uppercase tracking-widest mb-4">Company</h4>
                    <ul class="space-y-2.5 text-sm text-gray-400">
                        <li><a href="#why-us" class="hover:text-[#D52A63] transition-colors">Become a Professional</a></li>
                        <li><a href="#why-us" class="hover:text-[#D52A63] transition-colors">Become a Buddy</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63] transition-colors">Request Home Keepr in your locality</a></li>
                    </ul>
                </div>

                <!-- Col 4: Legal -->
                <div>
                    <h4 class="text-xs font-bold text-gray-300 uppercase tracking-widest mb-4">Legal</h4>
                    <ul class="space-y-2.5 text-sm text-gray-400">
                        <li><a href="#legal" class="hover:text-[#D52A63] transition-colors">Terms &amp; Conditions</a></li>
                        <li><a href="#legal" class="hover:text-[#D52A63] transition-colors">Privacy Policy</a></li>
                        <li><a href="#legal" class="hover:text-[#D52A63] transition-colors">Cancellation Policy</a></li>
                        <li><a href="#legal" class="hover:text-[#D52A63] transition-colors">Photo Credits</a></li>
                    </ul>
                </div>

                <!-- Col 5: Press -->
                <div>
                    <h4 class="text-xs font-bold text-gray-300 uppercase tracking-widest mb-4">Press</h4>
                    <ul class="space-y-2.5 text-sm text-gray-400">
                        <li><a href="mailto:press@homekeepr.com" class="text-sm font-semibold text-[#2AB9D5] hover:underline">press@homekeepr.com</a></li>
                        <li><a href="#press" class="hover:text-[#D52A63] transition-colors">Press Kit</a></li>
                    </ul>
                </div>
            </div>

            <!-- All Services & All Cities Grids -->
            <div class="mt-12 pt-12 border-t border-gray-800 grid md:grid-cols-2 gap-10 md:gap-14">
                <div>
                    <h4 class="text-xs font-bold text-gray-300 uppercase tracking-widest mb-5">All services</h4>
                    <ul class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-gray-400">
                        <li><a href="#services" class="hover:text-[#D52A63]">Hourly bookings</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Bathroom Cleaning</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Fridge Cleaning</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Packing or Unpacking</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Utensils</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Kitchen Prep</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Dusting &amp; Wiping</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Sweeping &amp; Mopping</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Pre-Party Express Clean</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Complete Wardrobe Cleaning</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">After-Party Express Clean</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Ironing &amp; Folding</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Window Cleaning</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Laundry</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Kitchen Cleaning</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Balcony Cleaning</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Fan Cleaning</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Kitchen Cabinet Cleaning</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Plant Care</a></li>
                        <li><a href="#services" class="hover:text-[#D52A63]">Car Surface Cleaning</a></li>
                    </ul>
                </div>
                <div id="societies-list">
                    <h4 class="text-xs font-bold text-gray-300 uppercase tracking-widest mb-5">Cities we serve</h4>
                    <ul class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 text-xs font-normal text-gray-400">
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">DHA Lahore</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Bahria Town</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Canal Garden</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Gulberg</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Model Town</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Johar Town</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Wapda Town</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Valencia Town</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Lake City</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Askari 10 &amp; 11</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Cavalry Ground</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Garden Town</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Faisal Town</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">EME Society</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Paragon City</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">State Life</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">LDA Avenue</a></li>
                        <li><a href="#societies" class="font-normal hover:text-[#D52A63] transition-colors">Pak Arab</a></li>
                    </ul>
                </div>
            </div>

            <!-- Bottom Copyright -->
            <div class="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
                <p>© 2026 Home Keepr Technologies. All rights reserved.</p>
                <div class="flex gap-4">
                    <a href="#privacy" class="hover:text-gray-300">Privacy Policy</a>
                    <a href="#terms" class="hover:text-gray-300">Terms of Service</a>
                </div>
            </div>
        </div>
    </footer>

    <!-- Interactive Pronto-Style Booking Cart Modal -->
    <div id="bookingModal" class="modal-overlay">
        <div class="modal-card">
            <!-- Modal Header -->
            <div class="p-4 sm:p-5 border-b border-[#e5e7eb] flex items-center justify-between bg-[#f9fafb]">
                <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 flex items-center justify-center text-[#D52A63] font-bold text-lg">
                        ⚡
                    </div>
                    <div>
                        <h3 class="text-lg font-bold text-[#111827] leading-tight">Book House Help</h3>
                        <p class="text-xs text-[#6b7280]">Verified Pro · Instant 15m, Scheduled, or Recurring</p>
                    </div>
                </div>
                <button id="closeBookingModal" class="p-2 text-gray-400 hover:text-gray-700 rounded-full transition-colors" aria-label="Close modal">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>

            <!-- Modal Body (Form View) -->
            <form id="bookingForm" class="p-4 sm:p-6 overflow-y-auto space-y-5">
                <!-- Auth Bar inside Cart -->
                <div id="modalAuthBar" class="p-3 rounded-xl bg-[#f9fafb] border border-[#e5e7eb] flex items-center justify-between gap-3 text-xs">
                    <span class="text-gray-600">Sign in with Google to save bookings &amp; track in <b>/account</b></span>
                    <a href="/api/auth/google?returnTo=/" class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#e5e7eb] hover:border-[#D52A63] font-semibold text-[#111827]">
                        Continue with Google
                    </a>
                </div>

                <!-- 1. Booking Mode Switcher (Instant / Scheduled / Recurring) -->
                <div>
                    <div class="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-[#f3f4f6] border border-[#e5e7eb]">
                        <button type="button" id="modeInstant" class="py-2 rounded-full text-xs font-bold transition-all bg-[#111827] text-white shadow-sm">
                            Instant (15m)
                        </button>
                        <button type="button" id="modeSchedule" class="py-2 rounded-full text-xs font-bold transition-all text-gray-600 hover:text-[#111827]">
                            Scheduled
                        </button>
                        <button type="button" id="modeRecurring" class="py-2 rounded-full text-xs font-bold transition-all text-gray-600 hover:text-[#111827]">
                            Recurring
                        </button>
                    </div>

                    <!-- Scheduled Slot Controls -->
                    <div id="scheduleTimeWrapper" class="hidden mt-3 p-3 rounded-xl bg-[#f9fafb] border border-[#e5e7eb] grid grid-cols-2 gap-2.5">
                        <div>
                            <label class="block text-[11px] font-semibold text-gray-600 mb-1">Arrival Date</label>
                            <input type="date" id="scheduledDateInput" class="w-full text-xs p-2 rounded-lg border border-[#e5e7eb] bg-white focus:border-[#D52A63] focus:outline-none">
                        </div>
                        <div>
                            <label class="block text-[11px] font-semibold text-gray-600 mb-1">Time Slot</label>
                            <select id="scheduledTimeInput" class="w-full text-xs p-2 rounded-lg border border-[#e5e7eb] bg-white focus:border-[#D52A63] focus:outline-none">
                                <option value="09:00">09:00 AM</option>
                                <option value="10:30">10:30 AM</option>
                                <option value="12:00" selected>12:00 PM</option>
                                <option value="14:00">02:00 PM</option>
                                <option value="16:00">04:00 PM</option>
                                <option value="18:00">06:00 PM</option>
                                <option value="20:00">08:00 PM</option>
                            </select>
                        </div>
                    </div>

                    <!-- Recurring Plan Controls -->
                    <div id="recurringWrapper" class="hidden mt-3 p-3.5 rounded-xl bg-[#f9fafb] border border-[#e5e7eb] space-y-3">
                        <div>
                            <label class="block text-[11px] font-semibold text-gray-600 mb-1.5">Select Visit Days</label>
                            <div id="recurringDaysWrap" class="flex flex-wrap gap-1.5">
                                <button type="button" data-day="MON" class="rec-day-btn px-2.5 py-1 rounded-full text-[11px] font-semibold border border-[#D52A63] bg-[#D52A63] text-white">Mon</button>
                                <button type="button" data-day="TUE" class="rec-day-btn px-2.5 py-1 rounded-full text-[11px] font-semibold border border-[#D52A63] bg-[#D52A63] text-white">Tue</button>
                                <button type="button" data-day="WED" class="rec-day-btn px-2.5 py-1 rounded-full text-[11px] font-semibold border border-[#D52A63] bg-[#D52A63] text-white">Wed</button>
                                <button type="button" data-day="THU" class="rec-day-btn px-2.5 py-1 rounded-full text-[11px] font-semibold border border-[#D52A63] bg-[#D52A63] text-white">Thu</button>
                                <button type="button" data-day="FRI" class="rec-day-btn px-2.5 py-1 rounded-full text-[11px] font-semibold border border-[#D52A63] bg-[#D52A63] text-white">Fri</button>
                                <button type="button" data-day="SAT" class="rec-day-btn px-2.5 py-1 rounded-full text-[11px] font-semibold border border-[#D52A63] bg-[#D52A63] text-white">Sat</button>
                                <button type="button" data-day="SUN" class="rec-day-btn px-2.5 py-1 rounded-full text-[11px] font-semibold border border-[#D52A63] bg-[#D52A63] text-white">Sun</button>
                            </div>
                        </div>
                        <div class="grid grid-cols-3 gap-2">
                            <div>
                                <label class="block text-[11px] font-semibold text-gray-600 mb-1">Start Date</label>
                                <input type="date" id="recStartDate" class="w-full text-[11px] p-2 rounded-lg border border-[#e5e7eb] bg-white">
                            </div>
                            <div>
                                <label class="block text-[11px] font-semibold text-gray-600 mb-1">End Date</label>
                                <input type="date" id="recEndDate" class="w-full text-[11px] p-2 rounded-lg border border-[#e5e7eb] bg-white">
                            </div>
                            <div>
                                <label class="block text-[11px] font-semibold text-gray-600 mb-1">Starts At</label>
                                <select id="recStartTime" class="w-full text-[11px] p-2 rounded-lg border border-[#e5e7eb] bg-white">
                                    <option value="09:00">09:00 AM</option>
                                    <option value="10:30" selected>10:30 AM</option>
                                    <option value="12:00">12:00 PM</option>
                                    <option value="15:00">03:00 PM</option>
                                    <option value="17:30">05:30 PM</option>
                                </select>
                            </div>
                        </div>
                        <div class="flex items-center justify-between text-[11px] text-gray-600 pt-1 border-t border-gray-200">
                            <span>Best available verified Pro assigned per visit</span>
                            <span class="font-bold text-[#D52A63]"><span id="recVisitsCount">30</span> visits</span>
                        </div>
                    </div>
                </div>

                <!-- 2. Duration Plans (Loaded from Neon DB with Strikethrough Savings) -->
                <div>
                    <div class="flex items-center justify-between mb-2">
                        <label class="text-xs font-bold uppercase tracking-wider text-[#111827]">
                            1. Select Duration (PKR)
                        </label>
                        <span id="estTimeHint" class="text-[11px] text-[#2AB9D5] font-semibold">Est. tasks: ~45 mins</span>
                    </div>
                    <div id="durationGrid" class="duration-grid">
                        <button type="button" class="duration-pill" data-duration="30m" data-price="450" data-orig="650" data-label="0.5 hr">
                            <span class="text-xs font-bold text-[#111827]">0.5 hr</span>
                            <span class="pill-price text-[11px] text-[#111827] font-bold">Rs. 450</span>
                            <span class="text-[9px] text-gray-400 line-through">Rs. 650</span>
                        </button>
                        <button type="button" class="duration-pill active-pill" data-duration="1h" data-price="750" data-orig="1100" data-label="1 hr">
                            <span class="text-xs font-bold text-[#D52A63]">1 hr</span>
                            <span class="pill-price text-[11px] text-[#D52A63] font-bold">Rs. 750</span>
                            <span class="text-[9px] text-gray-400 line-through">Rs. 1,100</span>
                        </button>
                        <button type="button" class="duration-pill" data-duration="1.5h" data-price="1050" data-orig="1500" data-label="1.5 hrs">
                            <span class="text-xs font-bold text-[#111827]">1.5 hrs</span>
                            <span class="pill-price text-[11px] text-[#111827] font-bold">Rs. 1,050</span>
                            <span class="text-[9px] text-gray-400 line-through">Rs. 1,500</span>
                        </button>
                        <button type="button" class="duration-pill" data-duration="2h" data-price="1350" data-orig="1950" data-label="2 hrs">
                            <span class="text-xs font-bold text-[#111827]">2 hrs</span>
                            <span class="pill-price text-[11px] text-[#111827] font-bold">Rs. 1,350</span>
                            <span class="text-[9px] text-gray-400 line-through">Rs. 1,950</span>
                        </button>
                        <button type="button" class="duration-pill" data-duration="3h" data-price="1950" data-orig="2800" data-label="3 hrs">
                            <span class="text-xs font-bold text-[#111827]">3 hrs</span>
                            <span class="pill-price text-[11px] text-[#111827] font-bold">Rs. 1,950</span>
                            <span class="text-[9px] text-gray-400 line-through">Rs. 2,800</span>
                        </button>
                    </div>
                </div>

                <!-- 3. Stack Any of the 20 Chores (with Time Estimates) -->
                <div>
                    <div class="flex items-center justify-between mb-2">
                        <label class="text-xs font-bold uppercase tracking-wider text-[#111827]">
                            2. Stack Chores (How long does it take?)
                        </label>
                        <span class="text-[11px] font-semibold text-[#2AB9D5] bg-[#2AB9D5]/10 px-2 py-0.5 rounded-full">
                            Included in slot
                        </span>
                    </div>
                    <div id="modalServicesGrid" class="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1 text-xs">
                        <!-- Dynamically hydrated from /api/catalog -->
                    </div>
                </div>

                <!-- 4. Lahore Society, Address & Contact -->
                <div class="space-y-2.5">
                    <label class="block text-xs font-bold uppercase tracking-wider text-[#111827]">
                        3. Lahore Society, Address &amp; Contact
                    </label>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <select id="localitySelect" required class="w-full text-xs p-2.5 rounded-xl border border-[#e5e7eb] bg-white focus:border-[#D52A63] focus:outline-none">
                            <option value="">Select Lahore Society...</option>
                        </select>
                        <input type="text" id="addressInput" placeholder="House #, Street / Sector / Block" required class="w-full text-xs p-2.5 rounded-xl border border-[#e5e7eb] focus:border-[#D52A63] focus:outline-none">
                    </div>
                    <div class="grid grid-cols-2 gap-2.5">
                        <input type="text" id="customerNameInput" placeholder="Your Full Name" required class="w-full text-xs p-2.5 rounded-xl border border-[#e5e7eb] focus:border-[#D52A63] focus:outline-none">
                        <input type="tel" id="phoneInput" placeholder="+92 300 1234567" required class="w-full text-xs p-2.5 rounded-xl border border-[#e5e7eb] focus:border-[#D52A63] focus:outline-none">
                    </div>
                </div>

                <!-- 5. Coupons -->
                <div class="space-y-2">
                    <div class="flex gap-2">
                        <input type="text" id="couponCodeInput" placeholder="Promo code (e.g. WELCOME20)" class="flex-1 text-xs p-2.5 rounded-xl border border-[#e5e7eb] uppercase focus:border-[#D52A63] focus:outline-none">
                        <button type="button" id="applyCouponBtn" class="px-4 py-2 rounded-xl text-xs font-bold border border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white transition-colors">
                            Apply
                        </button>
                    </div>
                    <div id="couponQuickChips" class="flex flex-wrap items-center gap-1.5 text-[11px]"></div>
                    <p id="couponFeedback" class="text-[11px] hidden"></p>
                </div>

                <!-- 6. Pricing Summary (COD) -->
                <div class="p-3.5 rounded-2xl bg-[#f9fafb] border border-[#e5e7eb] space-y-1.5">
                    <div class="flex items-center justify-between text-xs text-gray-600">
                        <span>Duration (<span id="modalSelectedDuration" class="font-medium text-gray-900">1 hr</span>):</span>
                        <span id="modalSubtotalPrice" class="font-semibold text-gray-900">Rs. 750</span>
                    </div>
                    <div id="modalDiscountRow" class="hidden flex items-center justify-between text-xs text-emerald-700 font-medium">
                        <span>Coupon Savings:</span>
                        <span id="modalDiscountPrice">- Rs. 0</span>
                    </div>
                    <div class="flex items-center justify-between text-sm pt-1.5 border-t border-gray-200">
                        <span class="font-bold text-[#111827]">Total Due (Cash on Delivery):</span>
                        <span id="modalTotalPrice" class="font-extrabold text-base text-[#D52A63]">Rs. 750</span>
                    </div>
                </div>

                <p id="bookingError" class="hidden text-xs text-red-600 font-medium"></p>

                <!-- Submit Button -->
                <button type="submit" id="confirmBookingBtn" class="w-full btn-primary py-3.5 text-sm font-bold shadow-lg">
                    Confirm Booking · Rs. 750 (COD)
                </button>
            </form>

            <!-- Modal View 2: Live Dispatch & Safety PIN Tracker -->
            <div id="dispatchView" class="p-6 hidden text-center space-y-5 overflow-y-auto">
                <div class="w-16 h-16 mx-auto rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] flex items-center justify-center text-3xl">
                    ✓
                </div>
                <div>
                    <span id="dispatchStatusBadge" class="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#2AB9D5]/10 text-[#2AB9D5] mb-2">
                        ASSIGNED
                    </span>
                    <h3 class="text-2xl font-bold text-[#111827]">Your Pro is Confirmed!</h3>
                    <p class="text-xs text-gray-500 mt-1">Order ID: <span id="dispatchOrderId" class="font-mono font-bold text-gray-800">HK-000000</span></p>
                </div>

                <!-- Pro Profile Card -->
                <div class="p-4 rounded-2xl border border-[#e5e7eb] bg-[#f9fafb] text-left flex items-center gap-4">
                    <img id="dispatchProPhoto" src="/brand/Character.png" alt="Verified Pro" class="w-14 h-14 rounded-full object-cover bg-[#D52A63]/10 shrink-0">
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-2">
                            <h4 id="dispatchProName" class="font-bold text-base text-[#111827] truncate">Sadia Bibi</h4>
                            <span id="dispatchEtaBadge" class="text-xs font-bold text-[#2AB9D5] shrink-0">~15 mins ETA</span>
                        </div>
                        <p id="dispatchProRating" class="text-xs text-gray-600">4.96 ★ (540+ jobs completed)</p>
                        <span id="dispatchProBadge" class="inline-block mt-1 text-[10px] font-semibold text-[#D52A63] bg-[#D52A63]/10 px-2 py-0.5 rounded-full">
                            CNIC &amp; Police Background Verified
                        </span>
                    </div>
                </div>

                <!-- Security PIN, Duration and Total -->
                <div class="grid grid-cols-2 gap-3 text-left">
                    <div class="p-3 rounded-xl bg-white border border-[#e5e7eb]">
                        <p class="text-[11px] text-gray-500">Doorstep Safety PIN</p>
                        <p id="dispatchSafetyPin" class="text-xl font-mono font-extrabold text-[#D52A63]">0000</p>
                    </div>
                    <div class="p-3 rounded-xl bg-white border border-[#e5e7eb]">
                        <p class="text-[11px] text-gray-500">COD Due (<span id="dispatchDuration">1 hr</span>)</p>
                        <p id="dispatchTotal" class="text-xl font-extrabold text-[#111827]">Rs. 750</p>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-2.5 pt-2">
                    <a href="/account" class="btn-primary py-2.5 text-xs font-bold">
                        Track in My Bookings
                    </a>
                    <button type="button" id="closeDispatchBtn" class="btn-outline py-2.5 text-xs font-bold">
                        Done
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Locality Request Modal -->
    <div id="localityModal" class="modal-overlay">
        <div class="modal-card max-w-md">
            <div class="p-5 border-b border-[#e5e7eb] flex items-center justify-between bg-[#f9fafb]">
                <div>
                    <h3 class="text-lg font-bold text-[#111827]">Request Home Keepr</h3>
                    <p class="text-xs text-gray-500">Tell us your Lahore area &amp; we'll launch there next</p>
                </div>
                <button id="closeLocalityModal" type="button" class="p-2 text-gray-400 hover:text-gray-700 rounded-full" aria-label="Close locality modal">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <form id="localityForm" class="p-5 space-y-3.5">
                <input type="text" id="locAreaInput" placeholder="Area / Society Name (e.g. Lake City, Valencia)" required class="w-full text-xs p-3 rounded-xl border border-[#e5e7eb] focus:border-[#D52A63] focus:outline-none">
                <input type="text" id="locNameInput" placeholder="Your Name" required class="w-full text-xs p-3 rounded-xl border border-[#e5e7eb] focus:border-[#D52A63] focus:outline-none">
                <input type="tel" id="locPhoneInput" placeholder="Phone Number (+92 3XX XXXXXXX)" required class="w-full text-xs p-3 rounded-xl border border-[#e5e7eb] focus:border-[#D52A63] focus:outline-none">
                <input type="email" id="locEmailInput" placeholder="Email (optional)" class="w-full text-xs p-3 rounded-xl border border-[#e5e7eb] focus:border-[#D52A63] focus:outline-none">
                <p id="localityFeedback" class="hidden text-xs font-medium"></p>
                <button type="submit" class="w-full btn-primary py-3 text-sm font-bold">Submit Locality Request</button>
            </form>
        </div>
    </div>

    <!-- Main JavaScript Bundle -->
    <script src="/js/main.js"></script>
</body>
</html>"""

with open("public/index.html", "w", encoding="utf-8") as out:
    out.write(html)
print("Synchronized build_pronto_aligned.py successfully")
