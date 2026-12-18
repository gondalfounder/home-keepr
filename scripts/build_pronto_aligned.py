import os

html = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Home Keepr - Trusted house help in 15 minutes</title>
    <meta name="description" content="Trusted house help in 15 minutes. Vetted, background-checked house help delivered in minutes across cities.">
    <link rel="icon" type="image/png" href="/brand/Logo.png">
    <!-- Google Fonts: Inter (UI & Stepper), Urbanist, Lexend -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Lexend:wght@400;500;600;700&family=Urbanist:wght@700;800&display=swap" rel="stylesheet">
    <!-- Compiled Clean Tailwind CSS + Shadcn Minimal & Onboarding Stepper System -->
    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/shadcn-ui.css">
</head>
<body class="hk-clean bg-white text-[#18181b] antialiased">

    <!-- HEADER: Minimal Clean Top Bar with Direct Services Anchor, Sign in | Sign up, and "..." Menu -->
    <header class="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e4e4e7]">
        <div class="mx-auto max-w-7xl px-5 md:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4">
            <!-- Logo on left -->
            <a class="flex items-center shrink-0" aria-label="Home Keepr home" href="/">
                <img alt="Home Keepr" src="/brand/Logo.png" class="h-8 md:h-10 w-auto object-contain" />
            </a>

            <!-- Right Nav: Direct Links (No hover dropdown on Services) + Sign in | Sign up + Minimal "..." Menu -->
            <div class="flex items-center gap-2 sm:gap-2.5">
                <nav class="hidden lg:flex items-center gap-2" aria-label="Primary">
                    <a class="hk-pill hk-pill-sm" href="#why-us">Our Promise</a>
                    <a class="hk-pill hk-pill-sm" href="#services">Services</a>
                    <a class="hk-pill hk-pill-sm" href="#how-it-works">Book a Service</a>
                    <a class="hk-pill hk-pill-sm" href="#faqs">FAQs</a>
                </nav>

                <div id="authHeaderSlot" class="hidden sm:flex items-center gap-2 pl-2 border-l border-[#e4e4e7]">
                    <button type="button" onclick="window.openAuthModal('login')" class="hk-pill hk-pill-sm">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        <span>Sign in</span>
                    </button>
                    <button type="button" onclick="window.openAuthModal('signup')" class="hk-pill hk-pill-sm">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
                        <span>Create Account</span>
                    </button>
                </div>

                <!-- Minimal "..." Menu Trigger -->
                <div class="relative" id="moreMenuWrap">
                    <button id="moreMenuBtn" type="button" class="hk-dots-btn" aria-label="Open menu" aria-expanded="false" aria-controls="moreMenuPopover">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <circle cx="5" cy="12" r="1.75"/>
                            <circle cx="12" cy="12" r="1.75"/>
                            <circle cx="19" cy="12" r="1.75"/>
                        </svg>
                    </button>

                    <!-- Clean Minimal Dropdown Popover -->
                    <div id="moreMenuPopover" class="hk-menu-popover hidden" role="menu" aria-label="Quick navigation">
                        <a id="menuProfileBookingsLink" href="/account" class="hk-menu-item" role="menuitem">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            <span>Profile &amp; Bookings</span>
                        </a>
                        <a href="#why-us" class="hk-menu-item" role="menuitem">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                            <span>Our Promise</span>
                        </a>
                        <a href="#services" class="hk-menu-item" role="menuitem">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
                            <span>Services</span>
                        </a>
                        <button type="button" class="hk-menu-item" role="menuitem" onclick="window.openBookingWithService(); window.closeMoreMenu();">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
                            <span>Book a Service</span>
                        </button>
                        <button type="button" class="hk-menu-item" role="menuitem" onclick="window.openLocalityModal(); window.closeMoreMenu();">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                            <span>Request Locality</span>
                        </button>
                        <div class="hk-menu-divider"></div>
                        <a href="#faqs" class="hk-menu-item" role="menuitem">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                            <span>Get Help &amp; FAQs</span>
                        </a>
                        <div id="mobileAuthSlot" class="sm:hidden pt-1 mt-1 border-t border-[#f4f4f5]">
                            <button type="button" onclick="window.openAuthModal('login'); window.closeMoreMenu();" class="hk-menu-item" role="menuitem">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                                <span>Sign in</span>
                            </button>
                            <button type="button" onclick="window.openAuthModal('signup'); window.closeMoreMenu();" class="hk-menu-item" role="menuitem">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
                                <span>Create Account</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </header>

    <!-- HERO SECTION -->
    <section class="relative pt-6 md:pt-10 pb-0 overflow-hidden bg-white">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8">
            <div class="grid items-center lg:items-end gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
                <!-- Left column -->
                <div class="text-left pt-2 md:pt-4 pb-10 md:pb-14 z-10">
                    <!-- Badge styled cleanly like Screenshot 3's 2nd button -->
                    <div class="hk-pill hk-pill-sm mb-5">
                        <span class="w-2 h-2 rounded-full bg-[#D52A63]"></span>
                        <span>Trusted by 500+ homes.</span>
                    </div>

                    <h1 class="hero-heading">
                        <span class="inline-block text-[#18181b]">Trusted house help</span><br/>
                        <span class="inline-block text-[#D52A63]">in 15 minutes!</span>
                    </h1>

                    <p class="hero-subtext mt-3">
                        Your home, professionally cleaned - exactly when you need it.
                    </p>

                    <div class="mt-6 flex flex-wrap items-center gap-3">
                        <button type="button" onclick="window.openBookingWithService()" class="hk-btn-secondary">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
                            <span>Book a Service</span>
                        </button>
                        <button type="button" onclick="window.openLocalityModal()" class="hk-pill">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                            <span>Request in your locality</span>
                        </button>
                    </div>
                </div>

                <!-- Right column: New Home Keepr Team Image with black background cleanly removed -->
                <div class="w-full flex items-end justify-center lg:justify-end z-10 self-end">
                    <img src="/brand/hero-team.png" alt="Home Keepr Verified Professionals" class="w-full max-w-[380px] lg:max-w-[440px] max-h-[460px] lg:max-h-[510px] h-auto object-contain" style="-webkit-mask-image: linear-gradient(to bottom, black 0%, black 82%, transparent 100%); mask-image: linear-gradient(to bottom, black 0%, black 82%, transparent 100%);" />
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 2: FEATURED IN (Continuous 4-Logo Reveal Strip) -->
    <section class="py-12 border-y border-[#e4e4e7] bg-[#fafafa]">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8 text-center">
            <span class="hk-pill mb-8">Featured in</span>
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

    <!-- SECTION 3: OUR PROMISE (Stats & Trust with Clean Outline Icons) -->
    <section id="why-us" class="py-16 md:py-24 bg-[#fafafa] border-b border-[#e4e4e7]">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8">
            <div class="max-w-2xl mb-10">
                <span class="hk-pill mb-4">Our Promise</span>
                <h2 class="text-3xl md:text-4xl font-bold text-[#18181b]">No more planning around your house help.</h2>
                <p class="mt-4 text-base md:text-lg text-[#52525b] max-w-xl">Our team of verified Home Keepr Professionals are always on time.</p>
            </div>

            <!-- 3 Stat Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
                <div class="bg-white rounded-2xl p-6 border border-[#e4e4e7] flex items-start gap-4">
                    <div class="w-11 h-11 rounded-xl bg-[#f4f4f5] border border-[#e4e4e7] flex items-center justify-center text-[#18181b] shrink-0">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                    </div>
                    <div>
                        <p class="text-3xl font-bold text-[#18181b]">500<span class="text-[#D52A63]">+</span></p>
                        <p class="text-sm text-[#52525b] mt-1">Homes that trust us</p>
                    </div>
                </div>
                <div class="bg-white rounded-2xl p-6 border border-[#e4e4e7] flex items-start gap-4">
                    <div class="w-11 h-11 rounded-xl bg-[#f4f4f5] border border-[#e4e4e7] flex items-center justify-center text-[#18181b] shrink-0">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    </div>
                    <div>
                        <p class="text-3xl font-bold text-[#18181b]">1,000<span class="text-[#D52A63]">+</span></p>
                        <p class="text-sm text-[#52525b] mt-1">Hours saved</p>
                    </div>
                </div>
                <div class="bg-white rounded-2xl p-6 border border-[#e4e4e7] flex items-start gap-4">
                    <div class="w-11 h-11 rounded-xl bg-[#f4f4f5] border border-[#e4e4e7] flex items-center justify-center text-[#18181b] shrink-0">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                    </div>
                    <div>
                        <p class="text-3xl font-bold text-[#18181b]">25<span class="text-[#D52A63]">+</span></p>
                        <p class="text-sm text-[#52525b] mt-1">Verified Professionals</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 4: OUR SERVICES (Exact 20 WebP Icons & Grid) -->
    <section id="services" class="py-16 md:py-24 bg-white">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8">
            <div class="max-w-2xl mb-12">
                <span class="hk-pill mb-4">Our Services</span>
                <h2 class="text-3xl md:text-4xl font-bold text-[#18181b]">Book trusted house help.</h2>
                <p class="mt-4 text-base md:text-lg text-[#52525b]">From hourly bookings to express cleans to daily upkeep, Home Keepr’s got you covered. 20 services, transparent flat pricing.</p>
            </div>

            <!-- 20 Services Grid -->
            <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
                <div class="service-card group" onclick="window.openBookingWithService('Hourly bookings')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/hourly-bookings.webp" alt="Hourly bookings" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Hourly bookings</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Bathroom Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/bathroom-surface-cleaning.webp" alt="Bathroom Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Bathroom Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Fridge Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/fridge-surface-cleaning.webp" alt="Fridge Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Fridge Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Packing or Unpacking')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/packing-unpacking.webp" alt="Packing or Unpacking" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Packing or Unpacking</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Utensils')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/utensils.webp" alt="Utensils" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Utensils</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Kitchen Prep')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/kitchen-prep.webp" alt="Kitchen Prep" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Kitchen Prep</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Dusting & Wiping')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/dusting.webp" alt="Dusting & Wiping" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Dusting &amp; Wiping</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Sweeping & Mopping')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/sweeping-mopping.webp" alt="Sweeping & Mopping" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Sweeping &amp; Mopping</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Pre-Party Express Clean')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/pre-party-express-clean.webp" alt="Pre-Party Express Clean" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Pre-Party Express Clean</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Complete Wardrobe Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/complete-wardrobe-cleaning.webp" alt="Complete Wardrobe Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Complete Wardrobe Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('After-Party Express Clean')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/after-party-express-clean.webp" alt="After-Party Express Clean" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">After-Party Express Clean</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Ironing & Folding')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/ironing-folding.webp" alt="Ironing & Folding" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Ironing &amp; Folding</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Window Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/window.webp" alt="Window Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Window Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Laundry')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/laundry.webp" alt="Laundry" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Laundry</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Kitchen Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/kitchen-cleaning.webp" alt="Kitchen Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Kitchen Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Balcony Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/balcony.webp" alt="Balcony Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Balcony Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Fan Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/fan-cleaning.webp" alt="Fan Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Fan Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Kitchen Cabinet Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/kitchen-cabinet-cleaning.webp" alt="Kitchen Cabinet Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Kitchen Cabinet Cleaning</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Plant Care')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/plant-care.webp" alt="Plant Care" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Plant Care</h3>
                </div>
                <div class="service-card group" onclick="window.openBookingWithService('Car Surface Cleaning')">
                    <div class="service-icon-box p-3">
                        <img src="/icons/car-surface-cleaning.webp" alt="Car Surface Cleaning" class="w-full h-full object-contain">
                    </div>
                    <h3 class="text-sm font-semibold text-[#18181b] leading-tight">Car Surface Cleaning</h3>
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 5: HOW IT WORKS (3D Service Showcase Ring) -->
    <section id="how-it-works" class="hk-stage" aria-label="Home Keepr services showcase">
        <div class="hk-bg" aria-hidden="true"></div>

        <div class="hk-canvas" id="hkCanvas">
            <div class="hk-stack">
                <h2 class="hk-h1 l1" id="hkH1a">BOOK TRUSTED HELP</h2>
                <h2 class="hk-h1 l2" id="hkH1b">IN 15 MINUTES</h2>
                <p class="hk-sub s1" id="hkSub1"><b>20 vetted home services</b> delivered across Lahore.</p>

                <a href="javascript:void(0)" onclick="window.openBookingWithService()" class="hk-btn-secondary hk-cta2" id="hkCta2">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
                    <span>Book a service</span>
                </a>
            </div>

            <div class="hk-showcase" id="hkShowcase">
                <div class="hk-ring" id="hkRing"></div>
            </div>
        </div>
    </section>

    <!-- SECTION 6: CLIENT REVIEWS (Continuous Reveal Marquee) -->
    <section id="reviews" class="py-16 md:py-24 bg-[#fafafa] border-b border-[#e4e4e7]">
        <div class="mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8">
            <div class="reviews-ref-panel">
                <span class="reviews-ref-watermark" aria-hidden="true">“</span>

                <div class="text-center max-w-xl mx-auto mb-6 relative z-10">
                    <span class="hk-pill mb-3">Our Testimonials</span>
                    <p class="mt-2 text-sm md:text-base text-[#52525b]">Trusted by 500+ households across Lahore.</p>
                </div>

                <div id="reviewsViewport" class="reviews-marquee-viewport">
                    <div id="reviewsTrack" class="reviews-marquee-track" aria-label="Customer testimonials carousel">
                        <article class="ref-review-card">
                            <div class="ref-review-avatar bg-[#f4f4f5] text-[#18181b]">A</div>
                            <p class="text-sm font-semibold text-[#18181b]">Ayesha Khan</p>
                            <p class="text-[11px] font-medium text-[#71717a]">Lahore</p>
                            <div class="ref-quote-box">
                                <span class="ref-quote-mark-open" aria-hidden="true">“</span>
                                <p class="text-xs sm:text-[13px] text-[#52525b] leading-relaxed relative z-10">Great value for money. The urgency was handled well without compromising quality. Spotless every time.</p>
                                <span class="ref-quote-mark-close" aria-hidden="true">”</span>
                            </div>
                        </article>
                        <article class="ref-review-card">
                            <div class="ref-review-avatar bg-[#f4f4f5] text-[#18181b]">F</div>
                            <p class="text-sm font-semibold text-[#18181b]">Fatima Tariq</p>
                            <p class="text-[11px] font-medium text-[#71717a]">Lahore</p>
                            <div class="ref-quote-box">
                                <span class="ref-quote-mark-open" aria-hidden="true">“</span>
                                <p class="text-xs sm:text-[13px] text-[#52525b] leading-relaxed relative z-10">The service was simple and effective. Reached within 15 minutes and met every expectation without hassle.</p>
                                <span class="ref-quote-mark-close" aria-hidden="true">”</span>
                            </div>
                        </article>
                        <article class="ref-review-card">
                            <div class="ref-review-avatar bg-[#f4f4f5] text-[#18181b]">B</div>
                            <p class="text-sm font-semibold text-[#18181b]">Bilal Ahmed</p>
                            <p class="text-[11px] font-medium text-[#71717a]">Lahore</p>
                            <div class="ref-quote-box">
                                <span class="ref-quote-mark-open" aria-hidden="true">“</span>
                                <p class="text-xs sm:text-[13px] text-[#52525b] leading-relaxed relative z-10">My home was left spotless and fresh. Thorough attention to detail and verified polite staff.</p>
                                <span class="ref-quote-mark-close" aria-hidden="true">”</span>
                            </div>
                        </article>
                        <article class="ref-review-card">
                            <div class="ref-review-avatar bg-[#f4f4f5] text-[#18181b]">Z</div>
                            <p class="text-sm font-semibold text-[#18181b]">Zainab Malik</p>
                            <p class="text-[11px] font-medium text-[#71717a]">Lahore</p>
                            <div class="ref-quote-box">
                                <span class="ref-quote-mark-open" aria-hidden="true">“</span>
                                <p class="text-xs sm:text-[13px] text-[#52525b] leading-relaxed relative z-10">Preferences are kept as top priority. Task stacking saved our weekend completely. Highly recommended!</p>
                                <span class="ref-quote-mark-close" aria-hidden="true">”</span>
                            </div>
                        </article>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- SECTION 7: FAQS -->
    <section id="faqs" class="py-16 md:py-24 border-b border-[#e4e4e7] bg-white">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8">
            <div class="max-w-2xl mb-12">
                <span class="hk-pill mb-4">FAQ</span>
                <h2 class="text-3xl md:text-4xl font-bold text-[#18181b]">Frequently Asked Questions</h2>
                <p class="mt-4 text-base md:text-lg text-[#52525b]">Everything you need to know about Home Keepr.</p>
            </div>

            <div class="max-w-3xl divide-y divide-[#e4e4e7]">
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

    <!-- FOOTER (All Services & Cities Grids removed cleanly as requested) -->
    <footer class="bg-[#111827] text-white">
        <div class="mx-auto w-full max-w-7xl px-5 md:px-8 py-16 md:py-20">
            <div class="grid grid-cols-2 md:grid-cols-5 gap-10 md:gap-8">
                <div class="col-span-2 md:col-span-1">
                    <a class="inline-flex items-center" aria-label="Home Keepr home" href="/">
                        <img alt="Home Keepr" src="/brand/Logo.png" class="h-9 w-auto object-contain brightness-0 invert" />
                    </a>
                    <p class="mt-5 text-sm text-gray-400 leading-relaxed">
                        Feel free to reach us at:
                    </p>
                    <a href="mailto:help@homekeepr.com" class="text-sm font-medium text-[#2AB9D5] hover:underline block mt-1">help@homekeepr.com</a>
                    <p class="mt-4 text-sm text-gray-400">Careers:</p>
                    <a href="mailto:careers@homekeepr.com" class="text-sm font-medium text-[#2AB9D5] hover:underline block mt-1">careers@homekeepr.com</a>
                </div>

                <div>
                    <h4 class="text-xs font-semibold text-gray-300 uppercase tracking-widest mb-4">Support</h4>
                    <ul class="space-y-2.5 text-sm text-gray-400">
                        <li><a href="#faqs" class="hover:text-white transition-colors">Contact Us</a></li>
                        <li><a href="#faqs" class="hover:text-white transition-colors">Blog</a></li>
                        <li><a href="#faqs" class="hover:text-white transition-colors">Frequently Asked Questions</a></li>
                        <li><a href="#faqs" class="hover:text-white transition-colors">Delete Account</a></li>
                    </ul>
                </div>

                <div>
                    <h4 class="text-xs font-semibold text-gray-300 uppercase tracking-widest mb-4">Company</h4>
                    <ul class="space-y-2.5 text-sm text-gray-400">
                        <li><a href="#why-us" class="hover:text-white transition-colors">Become a Professional</a></li>
                        <li><a href="#why-us" class="hover:text-white transition-colors">Become a Buddy</a></li>
                        <li><a href="javascript:void(0)" onclick="window.openLocalityModal()" class="hover:text-white transition-colors">Request Home Keepr in your locality</a></li>
                    </ul>
                </div>

                <div>
                    <h4 class="text-xs font-semibold text-gray-300 uppercase tracking-widest mb-4">Legal</h4>
                    <ul class="space-y-2.5 text-sm text-gray-400">
                        <li><a href="#legal" class="hover:text-white transition-colors">Terms &amp; Conditions</a></li>
                        <li><a href="#legal" class="hover:text-white transition-colors">Privacy Policy</a></li>
                        <li><a href="#legal" class="hover:text-white transition-colors">Cancellation Policy</a></li>
                        <li><a href="#legal" class="hover:text-white transition-colors">Photo Credits</a></li>
                    </ul>
                </div>

                <div>
                    <h4 class="text-xs font-semibold text-gray-300 uppercase tracking-widest mb-4">Press</h4>
                    <ul class="space-y-2.5 text-sm text-gray-400">
                        <li><a href="mailto:press@homekeepr.com" class="text-sm font-medium text-[#2AB9D5] hover:underline">press@homekeepr.com</a></li>
                        <li><a href="#press" class="hover:text-white transition-colors">Press Kit</a></li>
                    </ul>
                </div>
            </div>

            <div class="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
                <p>© 2026 Home Keepr Technologies. All rights reserved.</p>
                <div class="flex gap-4">
                    <a href="#privacy" class="hover:text-gray-300">Privacy Policy</a>
                    <a href="#terms" class="hover:text-gray-300">Terms of Service</a>
                </div>
            </div>
        </div>
    </footer>

    <!-- 4-STEP ONBOARDING STEPPER BOOKING MODAL (Matches OnboardingStepper Component) -->
    <div id="bookingModal" class="modal-overlay">
        <div class="modal-card hk-stepper-card">
            <!-- Stepper Header -->
            <div class="hk-stepper-head">
                <div class="hk-stepper-top">
                    <div class="flex items-center gap-2">
                        <span class="w-7 h-7 rounded-full bg-[#f4f4f5] border border-[#e4e4e7] text-[#18181b] flex items-center justify-center">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>
                        </span>
                        <span class="text-sm font-semibold text-[#18181b]">Book House Help</span>
                    </div>
                    <button id="closeBookingModal" type="button" class="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-full transition-colors" aria-label="Close modal">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>

                <!-- 4-Step Indicator (Schedule -> Chores -> Details -> Done) -->
                <ol id="bookingStepperOl" class="hk-stepper-ol" aria-label="Booking progress">
                    <li class="hk-step-li hk-step-li--flex" data-step-item="0">
                        <div class="hk-step-node">
                            <span class="hk-step-circle is-current" data-step-circle="0">1</span>
                            <span class="hk-step-label is-active" data-step-label="0">Slot</span>
                        </div>
                        <div class="hk-step-connector"><div class="hk-step-connector-fill" data-step-fill="0"></div></div>
                    </li>
                    <li class="hk-step-li hk-step-li--flex" data-step-item="1">
                        <div class="hk-step-node">
                            <span class="hk-step-circle" data-step-circle="1">2</span>
                            <span class="hk-step-label" data-step-label="1">Chores</span>
                        </div>
                        <div class="hk-step-connector"><div class="hk-step-connector-fill" data-step-fill="1"></div></div>
                    </li>
                    <li class="hk-step-li hk-step-li--flex" data-step-item="2">
                        <div class="hk-step-node">
                            <span class="hk-step-circle" data-step-circle="2">3</span>
                            <span class="hk-step-label" data-step-label="2">Details</span>
                        </div>
                        <div class="hk-step-connector"><div class="hk-step-connector-fill" data-step-fill="2"></div></div>
                    </li>
                    <li class="hk-step-li" data-step-item="3">
                        <div class="hk-step-node">
                            <span class="hk-step-circle" data-step-circle="3">4</span>
                            <span class="hk-step-label" data-step-label="3">Done</span>
                        </div>
                    </li>
                </ol>
            </div>

            <!-- Form Body (Steps 1–3, one visible at a time) -->
            <form id="bookingForm" class="hk-stepper-form" novalidate>
                <div class="hk-stepper-viewport">
                    <!-- STEP 1: Mode & Duration -->
                    <div class="hk-step-pane" data-step-pane="0">
                        <div class="space-y-4">
                            <div class="flex items-start justify-between gap-2">
                                <div>
                                    <h3 class="text-base font-semibold tracking-tight text-zinc-900">Choose your booking slot</h3>
                                    <p class="text-xs text-zinc-500">Pick arrival mode and duration in PKR.</p>
                                </div>
                                <div id="modalAuthBar" class="shrink-0">
                                    <button type="button" onclick="window.openAuthModal('login')" class="hk-pill hk-pill-xs">
                                        <span>Sign in | Sign up</span>
                                    </button>
                                </div>
                            </div>

                            <!-- Segmented Mode Picker -->
                            <div>
                                <span class="hk-field-title mb-1.5">Dispatch mode</span>
                                <div class="hk-seg-group">
                                    <button type="button" id="modeInstant" class="hk-seg-btn is-active">Instant (15m)</button>
                                    <button type="button" id="modeSchedule" class="hk-seg-btn">Scheduled</button>
                                    <button type="button" id="modeRecurring" class="hk-seg-btn">Recurring</button>
                                </div>

                                <!-- Scheduled Controls -->
                                <div id="scheduleTimeWrapper" class="hidden mt-3 p-3 rounded-xl bg-zinc-50 border border-zinc-200 grid grid-cols-2 gap-2.5">
                                    <div>
                                        <label class="block text-[11px] font-medium text-zinc-500 mb-1">Arrival Date</label>
                                        <input type="date" id="scheduledDateInput" class="w-full text-xs p-2 rounded-lg border border-zinc-200 bg-white focus:border-zinc-400 focus:outline-none">
                                    </div>
                                    <div>
                                        <label class="block text-[11px] font-medium text-zinc-500 mb-1">Time Slot</label>
                                        <select id="scheduledTimeInput" class="w-full text-xs p-2 rounded-lg border border-zinc-200 bg-white focus:border-zinc-400 focus:outline-none">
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

                                <!-- Recurring Controls -->
                                <div id="recurringWrapper" class="hidden mt-3 p-3 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2.5">
                                    <div>
                                        <label class="block text-[11px] font-medium text-zinc-500 mb-1.5">Visit Days</label>
                                        <div id="recurringDaysWrap" class="flex flex-wrap gap-1.5">
                                            <button type="button" data-day="MON" class="rec-day-btn hk-pill hk-pill-xs bg-zinc-900 text-white border-zinc-900">Mon</button>
                                            <button type="button" data-day="TUE" class="rec-day-btn hk-pill hk-pill-xs bg-zinc-900 text-white border-zinc-900">Tue</button>
                                            <button type="button" data-day="WED" class="rec-day-btn hk-pill hk-pill-xs bg-zinc-900 text-white border-zinc-900">Wed</button>
                                            <button type="button" data-day="THU" class="rec-day-btn hk-pill hk-pill-xs bg-zinc-900 text-white border-zinc-900">Thu</button>
                                            <button type="button" data-day="FRI" class="rec-day-btn hk-pill hk-pill-xs bg-zinc-900 text-white border-zinc-900">Fri</button>
                                            <button type="button" data-day="SAT" class="rec-day-btn hk-pill hk-pill-xs bg-zinc-900 text-white border-zinc-900">Sat</button>
                                            <button type="button" data-day="SUN" class="rec-day-btn hk-pill hk-pill-xs bg-zinc-900 text-white border-zinc-900">Sun</button>
                                        </div>
                                    </div>
                                    <div class="grid grid-cols-3 gap-2">
                                        <div>
                                            <label class="block text-[10px] font-medium text-zinc-500 mb-1">Start</label>
                                            <input type="date" id="recStartDate" class="w-full text-[11px] p-1.5 rounded-lg border border-zinc-200 bg-white">
                                        </div>
                                        <div>
                                            <label class="block text-[10px] font-medium text-zinc-500 mb-1">End</label>
                                            <input type="date" id="recEndDate" class="w-full text-[11px] p-1.5 rounded-lg border border-zinc-200 bg-white">
                                        </div>
                                        <div>
                                            <label class="block text-[10px] font-medium text-zinc-500 mb-1">Time</label>
                                            <select id="recStartTime" class="w-full text-[11px] p-1.5 rounded-lg border border-zinc-200 bg-white">
                                                <option value="09:00">09:00 AM</option>
                                                <option value="10:30" selected>10:30 AM</option>
                                                <option value="12:00">12:00 PM</option>
                                                <option value="15:00">03:00 PM</option>
                                                <option value="17:30">05:30 PM</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="flex items-center justify-between text-[11px] text-zinc-500 pt-1 border-t border-zinc-200">
                                        <span>Verified Pro assigned per visit</span>
                                        <span class="font-semibold text-zinc-900"><span id="recVisitsCount">30</span> visits</span>
                                    </div>
                                </div>
                            </div>

                            <!-- Duration Grid -->
                            <div>
                                <div class="flex items-center justify-between mb-1.5">
                                    <span class="hk-field-title">Select Duration</span>
                                    <span id="estTimeHint" class="text-[11px] text-zinc-500 font-medium">Used 40 / 60 mins</span>
                                </div>
                                <div id="durationGrid" class="duration-grid">
                                    <button type="button" class="duration-pill" data-duration="30m" data-price="450" data-orig="650" data-label="0.5 hr">
                                        <span class="text-xs font-semibold text-zinc-900">0.5 hr</span>
                                        <span class="pill-price text-[11px] text-zinc-900 font-semibold">Rs. 450</span>
                                    </button>
                                    <button type="button" class="duration-pill active-pill" data-duration="1h" data-price="750" data-orig="1100" data-label="1 hr">
                                        <span class="text-xs font-semibold text-zinc-900">1 hr</span>
                                        <span class="pill-price text-[11px] text-zinc-900 font-semibold">Rs. 750</span>
                                    </button>
                                    <button type="button" class="duration-pill" data-duration="1.5h" data-price="1050" data-orig="1500" data-label="1.5 hrs">
                                        <span class="text-xs font-semibold text-zinc-900">1.5 hrs</span>
                                        <span class="pill-price text-[11px] text-zinc-900 font-semibold">Rs. 1,050</span>
                                    </button>
                                    <button type="button" class="duration-pill" data-duration="2h" data-price="1350" data-orig="1950" data-label="2 hrs">
                                        <span class="text-xs font-semibold text-zinc-900">2 hrs</span>
                                        <span class="pill-price text-[11px] text-zinc-900 font-semibold">Rs. 1,350</span>
                                    </button>
                                    <button type="button" class="duration-pill" data-duration="3h" data-price="1950" data-orig="2800" data-label="3 hrs">
                                        <span class="text-xs font-semibold text-zinc-900">3 hrs</span>
                                        <span class="pill-price text-[11px] text-zinc-900 font-semibold">Rs. 1,950</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- STEP 2: Stack Chores -->
                    <div class="hk-step-pane hidden" data-step-pane="1">
                        <div class="space-y-3">
                            <div class="flex items-start justify-between gap-2">
                                <div>
                                    <h3 class="text-base font-semibold tracking-tight text-zinc-900">Stack your chores</h3>
                                    <p class="text-xs text-zinc-500">Combine tasks within your selected time budget.</p>
                                </div>
                                <span id="modalBudgetBadge" class="hk-pill hk-pill-xs">Used 40 / 60m</span>
                            </div>

                            <div class="w-full h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                                <div id="modalBudgetBar" class="h-full bg-zinc-900 transition-all duration-200" style="width: 66%;"></div>
                            </div>

                            <div id="modalServicesGrid" class="grid grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-1 text-xs">
                                <!-- Hydrated dynamically -->
                            </div>
                            <p id="stepChoresError" class="hidden hk-field-error">Select at least one chore to continue.</p>
                        </div>
                    </div>

                    <!-- STEP 3: Address, Contact & Promo -->
                    <div class="hk-step-pane hidden" data-step-pane="2">
                        <div class="space-y-3">
                            <div>
                                <h3 class="text-base font-semibold tracking-tight text-zinc-900">Where should we arrive?</h3>
                                <p class="text-xs text-zinc-500">Enter your Lahore society, address, and contact details.</p>
                            </div>

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <label class="hk-field-label">
                                    <span class="hk-field-title">Lahore Society</span>
                                    <span id="fieldBoxSociety" class="hk-field-box">
                                        <span class="hk-field-icon">
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                                        </span>
                                        <select id="localitySelect" required class="hk-field-input bg-transparent">
                                            <option value="">Select Society...</option>
                                        </select>
                                    </span>
                                    <span id="errSociety" class="hidden hk-field-error">Select your Lahore society</span>
                                </label>

                                <label class="hk-field-label">
                                    <span class="hk-field-title">House / Street / Block</span>
                                    <span id="fieldBoxAddress" class="hk-field-box">
                                        <span class="hk-field-icon">
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                                        </span>
                                        <input type="text" id="addressInput" placeholder="House 12, Block B" required class="hk-field-input">
                                    </span>
                                    <span id="errAddress" class="hidden hk-field-error">Enter street address</span>
                                </label>
                            </div>

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <label class="hk-field-label">
                                    <span class="hk-field-title">Full name</span>
                                    <span id="fieldBoxName" class="hk-field-box">
                                        <span class="hk-field-icon">
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                        </span>
                                        <input type="text" id="customerNameInput" placeholder="Ayesha Khan" required class="hk-field-input">
                                    </span>
                                    <span id="errName" class="hidden hk-field-error">Tell us your name</span>
                                </label>

                                <label class="hk-field-label">
                                    <span class="hk-field-title">Phone number</span>
                                    <span id="fieldBoxPhone" class="hk-field-box">
                                        <span class="hk-field-icon">
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                                        </span>
                                        <input type="tel" id="phoneInput" placeholder="+92 300 1234567" required class="hk-field-input">
                                    </span>
                                    <span id="errPhone" class="hidden hk-field-error">Enter a valid phone number</span>
                                </label>
                            </div>

                            <!-- Promo + Summary -->
                            <div class="pt-1 space-y-2">
                                <div class="flex gap-2">
                                    <input type="text" id="couponCodeInput" placeholder="Promo code (e.g. WELCOME20)" class="flex-1 text-xs px-3 py-2 rounded-xl border border-zinc-200 uppercase focus:border-zinc-400 focus:outline-none">
                                    <button type="button" id="applyCouponBtn" class="hk-pill hk-pill-sm">Apply</button>
                                </div>
                                <div id="couponQuickChips" class="flex flex-wrap items-center gap-1.5 text-[11px]"></div>
                                <p id="couponFeedback" class="text-[11px] hidden"></p>
                            </div>

                            <div class="p-3 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1">
                                <div class="flex items-center justify-between text-xs text-zinc-500">
                                    <span>Duration (<span id="modalSelectedDuration" class="font-medium text-zinc-900">1 hr</span>)</span>
                                    <span id="modalSubtotalPrice" class="font-medium text-zinc-900">Rs. 750</span>
                                </div>
                                <div id="modalDiscountRow" class="hidden flex items-center justify-between text-xs text-emerald-700 font-medium">
                                    <span>Coupon Savings</span>
                                    <span id="modalDiscountPrice">- Rs. 0</span>
                                </div>
                                <div class="flex items-center justify-between text-xs pt-1 border-t border-zinc-200">
                                    <span class="font-semibold text-zinc-900">Total Due (Cash on Delivery)</span>
                                    <span id="modalTotalPrice" class="font-bold text-sm text-zinc-900">Rs. 750</span>
                                </div>
                            </div>

                            <p id="bookingError" class="hidden text-xs text-rose-500 font-medium"></p>
                        </div>
                    </div>
                </div>

                <!-- Stepper Footer (Back / Continue / Confirm) -->
                <div class="hk-stepper-footer">
                    <button type="button" id="stepBackBtn" class="hk-pill hk-pill-sm opacity-0 pointer-events-none">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                        <span>Back</span>
                    </button>

                    <div class="flex items-center gap-2">
                        <button type="button" id="stepNextBtn" class="hk-btn-primary">
                            <span>Continue</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                        </button>
                        <button type="submit" id="confirmBookingBtn" class="hidden hk-btn-primary">
                            <span id="confirmBookingLabel">Confirm · Rs. 750 (COD)</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                        </button>
                    </div>
                </div>
            </form>

            <!-- STEP 4: Confirmation & Live Dispatch Tracker (Matches OnboardingStepper Done Step) -->
            <div id="dispatchView" class="hidden p-5 hk-done-wrap space-y-4 overflow-y-auto">
                <div class="relative mt-1">
                    <span class="hk-done-ring"></span>
                    <span class="hk-done-badge">
                        <svg viewBox="0 0 24 24" class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
                    </span>
                </div>

                <div>
                    <div class="flex items-center justify-center gap-1.5 mb-1.5">
                        <span id="dispatchStatusBadge" class="hk-pill hk-pill-xs">ASSIGNED</span>
                        <span class="hk-pill hk-pill-xs font-mono" id="dispatchOrderId">HK-000000</span>
                    </div>
                    <h3 class="text-base font-semibold tracking-tight text-zinc-900">You're all set, Pro confirmed</h3>
                    <p class="text-xs text-zinc-500 mt-0.5">Live tracking &amp; Doorstep Safety PIN below.</p>
                </div>

                <div class="w-full p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50 text-left flex items-center gap-3">
                    <img id="dispatchProPhoto" src="/brand/hero-team.png" alt="Verified Pro" class="w-12 h-12 rounded-full object-cover bg-white border border-zinc-200 shrink-0">
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-2">
                            <h4 id="dispatchProName" class="font-semibold text-sm text-zinc-900 truncate">Sadia Bibi</h4>
                            <span id="dispatchEtaBadge" class="hk-pill hk-pill-xs shrink-0">~15 mins ETA</span>
                        </div>
                        <p id="dispatchProRating" class="text-xs text-zinc-500 mt-0.5">4.96 ★ (540+ jobs)</p>
                    </div>
                </div>

                <div class="w-full grid grid-cols-2 gap-2.5 text-left">
                    <div class="p-3 rounded-xl bg-white border border-zinc-200">
                        <p class="text-[11px] text-zinc-500">Doorstep Safety PIN</p>
                        <p id="dispatchSafetyPin" class="text-lg font-mono font-bold text-zinc-900">0000</p>
                    </div>
                    <div class="p-3 rounded-xl bg-white border border-zinc-200">
                        <p class="text-[11px] text-zinc-500">COD Due (<span id="dispatchDuration">1 hr</span>)</p>
                        <p id="dispatchTotal" class="text-lg font-bold text-zinc-900">Rs. 750</p>
                    </div>
                </div>

                <div class="w-full flex gap-2 pt-1">
                    <button type="button" id="closeDispatchBtn" class="hk-pill flex-1">Done</button>
                    <a href="/account" class="hk-btn-primary flex-1">
                        <span>My Bookings</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                    </a>
                </div>
            </div>
        </div>
    </div>

    <!-- Locality Request Modal -->
    <div id="localityModal" class="modal-overlay">
        <div class="modal-card max-w-md">
            <div class="p-5 border-b border-[#e4e4e7] flex items-center justify-between bg-[#fafafa]">
                <div>
                    <h3 class="text-base font-semibold text-[#18181b]">Request Home Keepr</h3>
                    <p class="text-xs text-zinc-500">Tell us your Lahore area &amp; we'll launch there next</p>
                </div>
                <button id="closeLocalityModal" type="button" class="p-2 text-zinc-400 hover:text-zinc-900 rounded-full" aria-label="Close locality modal">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <form id="localityForm" class="p-5 space-y-3.5">
                <input type="text" id="locAreaInput" placeholder="Area / Society Name (e.g. Lake City, Valencia)" required class="w-full text-xs p-3 rounded-xl border border-zinc-200 focus:border-zinc-400 focus:outline-none">
                <input type="text" id="locNameInput" placeholder="Your Name" required class="w-full text-xs p-3 rounded-xl border border-zinc-200 focus:border-zinc-400 focus:outline-none">
                <input type="tel" id="locPhoneInput" placeholder="Phone Number (+92 3XX XXXXXXX)" required class="w-full text-xs p-3 rounded-xl border border-zinc-200 focus:border-zinc-400 focus:outline-none">
                <input type="email" id="locEmailInput" placeholder="Email (optional)" class="w-full text-xs p-3 rounded-xl border border-zinc-200 focus:border-zinc-400 focus:outline-none">
                <p id="localityFeedback" class="hidden text-xs font-medium"></p>
                <button type="submit" class="w-full hk-btn-primary">Submit Locality Request</button>
            </form>
        </div>
    </div>

    <!-- Auth Modal (Email + Password + Email Verification Code + Google) -->
    <div id="authModal" class="modal-overlay">
        <div class="modal-card hk-stepper-card max-w-sm">
            <div class="hk-stepper-head flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                    <span class="w-7 h-7 rounded-lg bg-[#f4f4f5] border border-[#e4e4e7] flex items-center justify-center text-[#D52A63]">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </span>
                    <div>
                        <h3 id="authModalTitle" class="text-sm font-semibold text-zinc-900 leading-tight">Sign in to Home Keepr</h3>
                        <p id="authModalSub" class="text-[11px] text-zinc-500">Google or email with code verification</p>
                    </div>
                </div>
                <button id="closeAuthModal" type="button" class="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-full" aria-label="Close sign in modal">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
            </div>

            <div class="p-5 space-y-4 overflow-y-auto">
                <div id="authModeTabs" class="hk-auth-tabs">
                    <button type="button" id="authTabLogin" class="hk-auth-tab is-active">Sign in</button>
                    <button type="button" id="authTabSignup" class="hk-auth-tab">Create account</button>
                </div>

                <!-- Panel 1: Email + Password Login -->
                <form id="authLoginForm" class="space-y-3" novalidate>
                    <label class="hk-field-label">
                        <span class="hk-field-title">Email address</span>
                        <span class="hk-field-box">
                            <span class="hk-field-icon">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
                            </span>
                            <input type="email" id="loginEmailInput" placeholder="you@example.com" required autocomplete="email" class="hk-field-input">
                        </span>
                    </label>
                    <label class="hk-field-label">
                        <span class="hk-field-title">Password</span>
                        <span class="hk-field-box">
                            <span class="hk-field-icon">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                            </span>
                            <input type="password" id="loginPasswordInput" placeholder="Enter your password" required autocomplete="current-password" class="hk-field-input">
                        </span>
                    </label>
                    <div class="flex items-center justify-end">
                        <button type="button" id="showForgotBtn" class="text-[11px] font-medium text-zinc-500 hover:text-zinc-900">Forgot / set password via code?</button>
                    </div>
                    <p id="authLoginError" class="hidden text-xs text-rose-500 font-medium"></p>
                    <button type="submit" id="authLoginSubmit" class="w-full hk-btn-primary">Sign in</button>
                </form>

                <!-- Panel 2: Email + Password Signup -> Email Code Verification -->
                <div id="authSignupWrap" class="hidden space-y-3">
                    <form id="authSignupForm" class="space-y-3" novalidate>
                        <label class="hk-field-label">
                            <span class="hk-field-title">Full name</span>
                            <span class="hk-field-box">
                                <span class="hk-field-icon">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                </span>
                                <input type="text" id="signupNameInput" placeholder="Ayesha Khan" required class="hk-field-input">
                            </span>
                        </label>
                        <label class="hk-field-label">
                            <span class="hk-field-title">Email address</span>
                            <span class="hk-field-box">
                                <span class="hk-field-icon">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
                                </span>
                                <input type="email" id="signupEmailInput" placeholder="ayesha@example.com" required class="hk-field-input">
                            </span>
                        </label>
                        <label class="hk-field-label">
                            <span class="hk-field-title">Phone number</span>
                            <span class="hk-field-box">
                                <span class="hk-field-icon">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                                </span>
                                <input type="tel" id="signupPhoneInput" placeholder="+92 300 1234567" class="hk-field-input">
                            </span>
                        </label>
                        <label class="hk-field-label">
                            <span class="hk-field-title">Create password (min 8 chars)</span>
                            <span class="hk-field-box">
                                <span class="hk-field-icon">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                </span>
                                <input type="password" id="signupPasswordInput" placeholder="At least 8 characters" required class="hk-field-input">
                            </span>
                        </label>
                        <div>
                            <span class="hk-field-title mb-1.5">Select your sticker profile</span>
                            <div class="hk-gender-grid">
                                <button type="button" class="hk-gender-card signup-gender-btn" data-gender="MALE">
                                    <img src="/brand/stickers/male.svg" alt="Male sticker">
                                    <span class="text-xs font-semibold text-zinc-900">Male</span>
                                </button>
                                <button type="button" class="hk-gender-card signup-gender-btn" data-gender="FEMALE">
                                    <img src="/brand/stickers/female.svg" alt="Female sticker">
                                    <span class="text-xs font-semibold text-zinc-900">Female</span>
                                </button>
                            </div>
                        </div>
                        <p id="authSignupError" class="hidden text-xs text-rose-500 font-medium"></p>
                        <button type="submit" id="authSignupSubmit" class="w-full hk-btn-primary">Send Verification Code</button>
                    </form>

                    <!-- Verification Code Step -->
                    <form id="authVerifyForm" class="hidden space-y-3" novalidate>
                        <div class="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-600">
                            Enter the 6-digit verification code sent to <strong id="verifyEmailDisplay" class="text-zinc-900"></strong>.
                        </div>
                        <div>
                            <label class="hk-field-title mb-1.5">6-Digit Verification Code</label>
                            <input type="text" id="verifyCodeInput" inputmode="numeric" maxlength="6" placeholder="000000" required class="hk-otp-input">
                        </div>
                        <p id="authVerifyError" class="hidden text-xs text-rose-500 font-medium"></p>
                        <div class="flex gap-2">
                            <button type="button" id="verifyBackBtn" class="hk-pill flex-1">Back</button>
                            <button type="submit" id="authVerifySubmit" class="hk-btn-primary flex-1">Verify &amp; Create</button>
                        </div>
                    </form>
                </div>

                <!-- Panel 3: Forgot / Set Password -->
                <div id="authForgotWrap" class="hidden space-y-3">
                    <form id="authForgotStartForm" class="space-y-3" novalidate>
                        <p class="text-xs text-zinc-500">Enter your account email and we will send a 6-digit verification code to set a new password.</p>
                        <label class="hk-field-label">
                            <span class="hk-field-title">Account email</span>
                            <span class="hk-field-box">
                                <input type="email" id="forgotEmailInput" placeholder="you@example.com" required class="hk-field-input">
                            </span>
                        </label>
                        <p id="authForgotError" class="hidden text-xs text-rose-500 font-medium"></p>
                        <div class="flex gap-2">
                            <button type="button" id="forgotBackLoginBtn" class="hk-pill flex-1">Back</button>
                            <button type="submit" id="forgotStartBtn" class="hk-btn-primary flex-1">Send Code</button>
                        </div>
                    </form>

                    <form id="authForgotVerifyForm" class="hidden space-y-3" novalidate>
                        <p class="text-xs text-zinc-500">Enter the code sent to <strong id="forgotEmailDisplay" class="text-zinc-900"></strong> and your new password.</p>
                        <input type="text" id="forgotCodeInput" inputmode="numeric" maxlength="6" placeholder="000000" required class="hk-otp-input">
                        <label class="hk-field-label">
                            <span class="hk-field-title">New password (min 8 chars)</span>
                            <span class="hk-field-box">
                                <input type="password" id="forgotPasswordInput" placeholder="At least 8 characters" required class="hk-field-input">
                            </span>
                        </label>
                        <p id="authForgotVerifyError" class="hidden text-xs text-rose-500 font-medium"></p>
                        <button type="submit" id="forgotVerifyBtn" class="w-full hk-btn-primary">Update Password &amp; Sign in</button>
                    </form>
                </div>

                <div id="authGoogleDivider" class="hk-auth-divider">or</div>
                <a id="authGoogleBtn" href="/api/auth/google?returnTo=/" class="hk-pill w-full justify-center">
                    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/></svg>
                    <span>Continue with Google</span>
                </a>
            </div>
        </div>
    </div>

    <!-- Mandatory Post-Login Gender Sticker Modal (Users select Male/Female; no custom photo allowed) -->
    <div id="genderModal" class="modal-overlay">
        <div class="modal-card hk-stepper-card max-w-sm">
            <div class="hk-stepper-head">
                <h3 class="text-base font-semibold text-zinc-900">Choose your profile sticker</h3>
                <p class="text-xs text-zinc-500 mt-0.5">Select Male or Female to assign your profile avatar. Custom profile uploads are disabled.</p>
            </div>
            <div class="p-5 space-y-4">
                <div class="hk-gender-grid">
                    <button type="button" class="hk-gender-card gate-gender-btn" data-gender="MALE">
                        <img src="/brand/stickers/male.svg" alt="Male sticker">
                        <span class="text-xs font-semibold text-zinc-900">Male</span>
                    </button>
                    <button type="button" class="hk-gender-card gate-gender-btn" data-gender="FEMALE">
                        <img src="/brand/stickers/female.svg" alt="Female sticker">
                        <span class="text-xs font-semibold text-zinc-900">Female</span>
                    </button>
                </div>
                <p id="genderGateError" class="hidden text-xs text-rose-500 font-medium"></p>
                <button type="button" id="saveGenderGateBtn" class="w-full hk-btn-primary">Confirm Sticker</button>
            </div>
        </div>
    </div>

    <script src="/js/main.js"></script>
</body>
</html>
"""

with open("public/index.html", "w", encoding="utf-8") as out:
    out.write(html)
print("Synchronized build_pronto_aligned.py successfully")
