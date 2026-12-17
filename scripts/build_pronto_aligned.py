import os

html = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Home Keepr — Trusted house help in 15 minutes</title>
    <meta name="description" content="Trusted house help in 15 minutes across Lahore. Background-verified Home Keepr professionals for instant, scheduled, or recurring chores.">
    <link rel="icon" type="image/png" href="/brand/Logo.png">
    <!-- Google Fonts: Urbanist (700, 800) and Lexend (400, 500, 600, 700) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&family=Urbanist:wght@700;800&display=swap" rel="stylesheet">
    <!-- Compiled Tailwind CSS (Modals & Portal Utilities) + Editorial System -->
    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/editorial.css">
    <script data-hk-part="motion-gate">
      if (matchMedia('(prefers-reduced-motion: no-preference)').matches && CSS.supports('animation-timeline: view()')) {
        document.documentElement.setAttribute('data-hk-live', '');
      }
    </script>
</head>
<body class="hk-editorial antialiased">
    <a class="skip-link" href="#main">Skip to content</a>

    <!-- FLOATING AUTO-HIDE CAPSULE NAVIGATION -->
    <header id="nav">
        <nav class="nav__bar" aria-label="Main">
            <a class="nav__brand" href="#opening" aria-label="Home Keepr, back to top">
                <img alt="Home Keepr" src="/brand/Logo.png">
            </a>

            <ul class="nav__links">
                <li><a class="m-link-2" href="#why-us">Our Promise</a></li>
                <li class="nav__dropdown">
                    <button type="button" class="nav__link-btn m-link-2" aria-haspopup="true">
                        <span>Services</span>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    <div class="nav__mega">
                        <div class="grid grid-cols-2 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
                            <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#FAF8F5] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Hourly bookings')">
                                <div class="shrink-0 w-10 h-10 rounded-lg bg-[#EFECE4] overflow-hidden flex items-center justify-center p-1.5">
                                    <img src="/icons/hourly-bookings.webp" alt="Hourly bookings" class="w-full h-full object-contain">
                                </div>
                                <div class="min-w-0">
                                    <p class="text-sm font-semibold text-[#111827] truncate">Hourly bookings</p>
                                    <p class="text-xs text-[#5C5A55]">Flexible 30m – 3h slots</p>
                                </div>
                            </a>
                            <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#FAF8F5] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Utensils')">
                                <div class="shrink-0 w-10 h-10 rounded-lg bg-[#EFECE4] overflow-hidden flex items-center justify-center p-1.5">
                                    <img src="/icons/utensils.webp" alt="Utensils" class="w-full h-full object-contain">
                                </div>
                                <div class="min-w-0">
                                    <p class="text-sm font-semibold text-[#111827] truncate">Utensils</p>
                                    <p class="text-xs text-[#5C5A55]">Dishes &amp; sink cleaning</p>
                                </div>
                            </a>
                            <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#FAF8F5] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Bathroom Cleaning')">
                                <div class="shrink-0 w-10 h-10 rounded-lg bg-[#EFECE4] overflow-hidden flex items-center justify-center p-1.5">
                                    <img src="/icons/bathroom-surface-cleaning.webp" alt="Bathroom Cleaning" class="w-full h-full object-contain">
                                </div>
                                <div class="min-w-0">
                                    <p class="text-sm font-semibold text-[#111827] truncate">Bathroom Cleaning</p>
                                    <p class="text-xs text-[#5C5A55]">Tiles, toilet &amp; mirror</p>
                                </div>
                            </a>
                            <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#FAF8F5] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Sweeping &amp; Mopping')">
                                <div class="shrink-0 w-10 h-10 rounded-lg bg-[#EFECE4] overflow-hidden flex items-center justify-center p-1.5">
                                    <img src="/icons/sweeping-mopping.webp" alt="Sweeping &amp; Mopping" class="w-full h-full object-contain">
                                </div>
                                <div class="min-w-0">
                                    <p class="text-sm font-semibold text-[#111827] truncate">Sweeping &amp; Mopping</p>
                                    <p class="text-xs text-[#5C5A55]">Floor broom &amp; wet mop</p>
                                </div>
                            </a>
                            <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#FAF8F5] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Kitchen Prep')">
                                <div class="shrink-0 w-10 h-10 rounded-lg bg-[#EFECE4] overflow-hidden flex items-center justify-center p-1.5">
                                    <img src="/icons/kitchen-prep.webp" alt="Kitchen Prep" class="w-full h-full object-contain">
                                </div>
                                <div class="min-w-0">
                                    <p class="text-sm font-semibold text-[#111827] truncate">Kitchen Prep</p>
                                    <p class="text-xs text-[#5C5A55]">Chopping &amp; marination</p>
                                </div>
                            </a>
                            <a class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#FAF8F5] transition-colors" href="javascript:void(0)" onclick="window.openBookingWithService('Dusting &amp; Wiping')">
                                <div class="shrink-0 w-10 h-10 rounded-lg bg-[#EFECE4] overflow-hidden flex items-center justify-center p-1.5">
                                    <img src="/icons/dusting.webp" alt="Dusting &amp; Wiping" class="w-full h-full object-contain">
                                </div>
                                <div class="min-w-0">
                                    <p class="text-sm font-semibold text-[#111827] truncate">Dusting &amp; Wiping</p>
                                    <p class="text-xs text-[#5C5A55]">Furniture, TV &amp; shelves</p>
                                </div>
                            </a>
                        </div>
                        <div class="mt-3 pt-3 border-t border-[#e5e7eb] flex items-center justify-between text-xs">
                            <span class="text-[#5C5A55]">20 household services available</span>
                            <a href="#services" class="font-bold text-[#D52A63] hover:underline">View all 20 services →</a>
                        </div>
                    </div>
                </li>
                <li><a class="m-link-2" href="#coverage">Coverage</a></li>
                <li><a class="m-link-2" href="#pricing">Pricing</a></li>
                <li><a class="m-link-2" href="#faqs">FAQs</a></li>
            </ul>

            <div id="authHeaderSlot" class="nav__auth">
                <a href="/api/auth/google?returnTo=/" class="btn-google-compact">
                    <span class="g-badge">
                        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.21 24 12 24Z"/><path fill="#FBBC05" d="M5.03 14.02c-.25-.73-.39-1.52-.39-2.32s.14-1.59.39-2.32V6.24H1.03C.37 7.55 0 9.03 0 11.7s.37 4.15 1.03 5.46l4-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 7.04l4 3.14c.98-2.94 3.73-5.43 6.97-5.43Z"/></svg>
                    </span>
                    <span>Sign in</span>
                </a>
            </div>

            <button type="button" class="m-btn-2 nav__cta" onclick="window.openBookingWithService()">
                <span>Book Now</span>
                <span class="m-btn-2__mark" aria-hidden="true">
                    <svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>
                </span>
            </button>

            <button id="mobileMenuBtn" class="m-icon nav__menu" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h12M2 11h12"/></svg>
            </button>
        </nav>

        <!-- Full-Screen Editorial Mobile Menu Overlay -->
        <div id="menu" hidden>
            <button id="closeMobileNav" class="m-icon menu__close" type="button" aria-label="Close menu">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg>
            </button>
            <ul class="menu__links">
                <li><a href="#why-us">Our Promise</a></li>
                <li><a href="#services">Services (20)</a></li>
                <li><a href="#how-it-works">How It Works</a></li>
                <li><a href="#coverage">Lahore Coverage</a></li>
                <li><a href="#pricing">Pricing (PKR)</a></li>
                <li><a href="#reviews">Client Reviews</a></li>
                <li><a href="#faqs">FAQs</a></li>
                <li><a href="#closing-cta">Request Locality</a></li>
            </ul>
            <div class="pt-6 border-t border-white/15 space-y-3">
                <div id="mobileAuthSlot">
                    <a href="/api/auth/google?returnTo=/" class="btn-google-brand w-full text-sm">
                        <span class="g-badge">
                            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.21 24 12 24Z"/><path fill="#FBBC05" d="M5.03 14.02c-.25-.73-.39-1.52-.39-2.32s.14-1.59.39-2.32V6.24H1.03C.37 7.55 0 9.03 0 11.7s.37 4.15 1.03 5.46l4-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 7.04l4 3.14c.98-2.94 3.73-5.43 6.97-5.43Z"/></svg>
                        </span>
                        <span>Continue with Google</span>
                    </a>
                </div>
                <button type="button" class="m-btn w-full" onclick="window.openBookingWithService()">
                    <span>Book Service Now</span>
                    <span class="m-btn__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></span>
                </button>
            </div>
        </div>
    </header>

    <main id="main" class="hk-main">
        <!-- SECTION 1: OPENING / HERO -->
        <section id="opening" aria-labelledby="opening-title">
            <div class="opening__grid">
                <div>
                    <p class="m-text-4 opening__eyebrow">
                        <span class="pulse-dot" aria-hidden="true"><span></span><span></span></span>
                        <span>Lahore · 18 Societies · 15-Min Dispatch</span>
                    </p>
                    <h1 id="opening-title" class="opening__title">
                        Trusted house help
                        <span class="hk-accent-line">in 15 minutes!</span>
                    </h1>
                    <p class="opening__sub">
                        Your home, professionally cleaned — vetted, background-checked Home Keepr pros delivered at your doorstep on demand, scheduled, or recurring.
                    </p>
                    <div class="opening__actions">
                        <button type="button" class="m-btn" onclick="window.openBookingWithService()">
                            <span>Book a Pro Now</span>
                            <span class="m-btn__mark" aria-hidden="true">
                                <svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>
                            </span>
                        </button>
                        <a href="javascript:void(0)" onclick="window.openLocalityModal()" class="m-link text-[#111827] text-sm">
                            Request Home Keepr in your locality
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                        </a>
                    </div>

                    <div class="opening__facts">
                        <div>
                            <p class="opening__fact-val">500<span>+</span></p>
                            <p class="opening__fact-lbl">Lahore homes served</p>
                        </div>
                        <div>
                            <p class="opening__fact-val">Rs. 450</p>
                            <p class="opening__fact-lbl">Transparent 30m starting rate</p>
                        </div>
                        <div>
                            <p class="opening__fact-val">CNIC <span>&amp;</span> Police</p>
                            <p class="opening__fact-lbl">Biometric &amp; background checked</p>
                        </div>
                    </div>
                </div>

                <figure class="opening__media">
                    <span class="m-tag opening__media-tag">Verified Pros · Cash on Delivery</span>
                    <img src="/brand/Character.png" alt="Home Keepr Verified Professional" fetchpriority="high">
                </figure>
            </div>
        </section>

        <!-- SECTION 2: FEATURED IN LAHORE SOCIETIES -->
        <section id="featured-in" aria-label="Featured Lahore housing societies">
            <div class="featured__top">
                <p class="m-text-4 featured__label">Featured across Lahore</p>
                <p class="m-text-6 featured__sub">Instant 15-minute clusters &amp; scheduled societies</p>
            </div>
            <div id="featuredViewport" class="featured-viewport">
                <div id="featuredTrack" class="featured-track">
                    <div class="featured-logo-card"><img src="/brand/bahria-town.png" alt="Bahria Town"></div>
                    <div class="featured-logo-card"><img src="/brand/dha-lahore.png" alt="DHA Lahore"></div>
                    <div class="featured-logo-card"><img src="/brand/societies/faisal-town.png" alt="Faisal Town Phase II"></div>
                    <div class="featured-logo-card"><img src="/brand/societies/model-town.png" alt="Model Town Society"></div>
                    <div class="featured-logo-card"><img src="/brand/societies/lda-avenue.png" alt="LDA Avenue 1"></div>
                    <div class="featured-logo-card"><img src="/brand/societies/paragon-city.png" alt="Paragon City"></div>
                    <div class="featured-logo-card"><img src="/brand/societies/gulberg.png" alt="Gulberg"></div>
                    <div class="featured-logo-card"><img src="/brand/societies/wapda-town.png" alt="Wapda Town"></div>
                </div>
            </div>
        </section>

        <!-- SECTION 3: OUR PROMISE — INVERTED SWEEP BANDS -->
        <section id="why-us" aria-labelledby="promises-title">
            <div class="hk-sec-head">
                <h2 class="m-text-2 text-white" id="promises-title" data-hk-motion="shift">
                    <span class="line">No more</span>
                    <span class="line">waiting.</span>
                </h2>
                <p class="m-text hk-sec-intro hk-sec-intro--on-accent">
                    Our full-time team of verified Home Keepr Professionals are trained, background-checked, and always on time.
                </p>
            </div>
            <ol class="promises__list" data-hk-items=":scope > .promises__item" data-hk-fixed="4">
                <li class="promises__item">
                    <div class="promises__band">
                        <span class="promises__field" aria-hidden="true"></span>
                        <p class="promises__line" style="--len:18">15-minute arrival.</p>
                    </div>
                    <p class="promises__kicker">500+ Homes</p>
                    <p class="m-text promises__text">Active rapid-dispatch hubs across 12 live Lahore societies deliver a pro to your door in ~15 minutes.</p>
                </li>
                <li class="promises__item">
                    <div class="promises__band">
                        <span class="promises__field" aria-hidden="true"></span>
                        <p class="promises__line" style="--len:19">Verified pros only.</p>
                    </div>
                    <p class="promises__kicker">25+ Vetted Pros</p>
                    <p class="m-text promises__text">Every professional clears biometric CNIC verification, police clearance, and hands-on quality training.</p>
                </li>
                <li class="promises__item">
                    <div class="promises__band">
                        <span class="promises__field" aria-hidden="true"></span>
                        <p class="promises__line" style="--len:17">Stack any chores.</p>
                    </div>
                    <p class="promises__kicker">1,000+ Hours Saved</p>
                    <p class="m-text promises__text">Combine dishes, sweeping, kitchen prep, laundry, or bathroom cleaning in a single time slot at Rs. 0 extra.</p>
                </li>
                <li class="promises__item">
                    <div class="promises__band">
                        <span class="promises__field" aria-hidden="true"></span>
                        <p class="promises__line" style="--len:19">No monthly lock-in.</p>
                    </div>
                    <p class="promises__kicker">Pay COD After</p>
                    <p class="m-text promises__text">Book a single 30-minute reset, schedule ahead, or pick recurring weekly days — pay Cash on Delivery.</p>
                </li>
            </ol>
        </section>

        <!-- SECTION 4: SERVICES — DEALT FLAGSHIP DECK + FULL 20-SERVICE GRID -->
        <section id="services" aria-labelledby="services-title">
            <div class="hk-sec-head">
                <h2 class="m-text-2" id="services-title" data-hk-motion="shift">
                    <span class="line">Twenty</span>
                    <span class="line">services.</span>
                </h2>
                <p class="m-text hk-sec-intro">
                    From 30-minute express rescues to 3-hour deep resets — pick a flagship bundle or tap any of the 20 chores below to book.
                </p>
            </div>

            <!-- 4 Dealt Flagship Cards -->
            <ol class="squads__deck" data-hk-items=":scope > .squads__card">
                <li class="squads__card" onclick="window.openBookingWithService('Sweeping & Mopping')">
                    <p class="m-text-4">Daily Upkeep</p>
                    <h3 class="m-text-3">Sweeping &amp; Mopping</h3>
                    <figure class="squads__photo"><img src="/icons/sweeping-mopping.webp" alt="Sweeping and Mopping" loading="lazy"></figure>
                    <p class="m-text-6">Complete floor broom, corner dusting, and wet mop across lounges and bedrooms.</p>
                    <ul class="squads__tags"><li class="m-tag">~25 mins</li><li class="m-tag">Instant 15m</li><li class="m-tag">Most Booked</li></ul>
                </li>
                <li class="squads__card" onclick="window.openBookingWithService('Utensils')">
                    <p class="m-text-4">Kitchen Flow</p>
                    <h3 class="m-text-3">Utensils &amp; Prep</h3>
                    <figure class="squads__photo"><img src="/icons/utensils.webp" alt="Utensils and Sink Cleaning" loading="lazy"></figure>
                    <p class="m-text-6">Sink full of dishes cleared, counters sanitized, and vegetables prepped for dinner.</p>
                    <ul class="squads__tags"><li class="m-tag">~20 mins</li><li class="m-tag">Stackable</li><li class="m-tag">Zero Mess</li></ul>
                </li>
                <li class="squads__card" onclick="window.openBookingWithService('Bathroom Cleaning')">
                    <p class="m-text-4">Deep Sanitize</p>
                    <h3 class="m-text-3">Bathroom Reset</h3>
                    <figure class="squads__photo"><img src="/icons/bathroom-surface-cleaning.webp" alt="Bathroom Surface Cleaning" loading="lazy"></figure>
                    <p class="m-text-6">Tile scrub, mirror polish, washbasin shine, and full fixture sanitization.</p>
                    <ul class="squads__tags"><li class="m-tag">~25 mins</li><li class="m-tag">Sanitized</li><li class="m-tag">Flat Rate</li></ul>
                </li>
                <li class="squads__card" onclick="window.openBookingWithService('Pre-Party Express Clean')">
                    <p class="m-text-4">Host Ready</p>
                    <h3 class="m-text-3">Party Express</h3>
                    <figure class="squads__photo"><img src="/icons/pre-party-express-clean.webp" alt="Pre-Party Express Clean" loading="lazy"></figure>
                    <p class="m-text-6">Rapid guest-area reset before dawat — or full aftermath cleanup the next morning.</p>
                    <ul class="squads__tags"><li class="m-tag">~45 mins</li><li class="m-tag">Pre &amp; Post</li><li class="m-tag">Event Ready</li></ul>
                </li>
            </ol>

            <!-- Complete 20-Service Hairline Catalog -->
            <div class="hk-catalog-wrap" data-hk-motion="rise" data-hk-enter="92%">
                <div class="hk-catalog-bar">
                    <h3 class="m-text-3">All 20 Chores — Tap to Book</h3>
                    <span class="m-text-6 text-[#5C5A55]">Stack multiple chores into one slot · Time-budget auto-checked</span>
                </div>
                <div class="hk-catalog-grid">
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Hourly bookings')">
                        <div class="hk-catalog-icon"><img src="/icons/hourly-bookings.webp" alt="Hourly bookings" loading="lazy"></div>
                        <span class="hk-catalog-title">Hourly bookings</span>
                        <span class="hk-catalog-meta"><span>~30m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Bathroom Cleaning')">
                        <div class="hk-catalog-icon"><img src="/icons/bathroom-surface-cleaning.webp" alt="Bathroom Cleaning" loading="lazy"></div>
                        <span class="hk-catalog-title">Bathroom Cleaning</span>
                        <span class="hk-catalog-meta"><span>~25m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Fridge Cleaning')">
                        <div class="hk-catalog-icon"><img src="/icons/fridge-surface-cleaning.webp" alt="Fridge Cleaning" loading="lazy"></div>
                        <span class="hk-catalog-title">Fridge Cleaning</span>
                        <span class="hk-catalog-meta"><span>~20m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Packing or Unpacking')">
                        <div class="hk-catalog-icon"><img src="/icons/packing-unpacking.webp" alt="Packing or Unpacking" loading="lazy"></div>
                        <span class="hk-catalog-title">Packing or Unpacking</span>
                        <span class="hk-catalog-meta"><span>~40m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Utensils')">
                        <div class="hk-catalog-icon"><img src="/icons/utensils.webp" alt="Utensils" loading="lazy"></div>
                        <span class="hk-catalog-title">Utensils</span>
                        <span class="hk-catalog-meta"><span>~20m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Kitchen Prep')">
                        <div class="hk-catalog-icon"><img src="/icons/kitchen-prep.webp" alt="Kitchen Prep" loading="lazy"></div>
                        <span class="hk-catalog-title">Kitchen Prep</span>
                        <span class="hk-catalog-meta"><span>~20m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Dusting & Wiping')">
                        <div class="hk-catalog-icon"><img src="/icons/dusting.webp" alt="Dusting & Wiping" loading="lazy"></div>
                        <span class="hk-catalog-title">Dusting &amp; Wiping</span>
                        <span class="hk-catalog-meta"><span>~20m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Sweeping & Mopping')">
                        <div class="hk-catalog-icon"><img src="/icons/sweeping-mopping.webp" alt="Sweeping & Mopping" loading="lazy"></div>
                        <span class="hk-catalog-title">Sweeping &amp; Mopping</span>
                        <span class="hk-catalog-meta"><span>~25m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Pre-Party Express Clean')">
                        <div class="hk-catalog-icon"><img src="/icons/pre-party-express-clean.webp" alt="Pre-Party Express Clean" loading="lazy"></div>
                        <span class="hk-catalog-title">Pre-Party Express Clean</span>
                        <span class="hk-catalog-meta"><span>~45m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Complete Wardrobe Cleaning')">
                        <div class="hk-catalog-icon"><img src="/icons/complete-wardrobe-cleaning.webp" alt="Complete Wardrobe Cleaning" loading="lazy"></div>
                        <span class="hk-catalog-title">Complete Wardrobe Cleaning</span>
                        <span class="hk-catalog-meta"><span>~50m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('After-Party Express Clean')">
                        <div class="hk-catalog-icon"><img src="/icons/after-party-express-clean.webp" alt="After-Party Express Clean" loading="lazy"></div>
                        <span class="hk-catalog-title">After-Party Express Clean</span>
                        <span class="hk-catalog-meta"><span>~45m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Ironing & Folding')">
                        <div class="hk-catalog-icon"><img src="/icons/ironing-folding.webp" alt="Ironing & Folding" loading="lazy"></div>
                        <span class="hk-catalog-title">Ironing &amp; Folding</span>
                        <span class="hk-catalog-meta"><span>~30m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Window Cleaning')">
                        <div class="hk-catalog-icon"><img src="/icons/window.webp" alt="Window Cleaning" loading="lazy"></div>
                        <span class="hk-catalog-title">Window Cleaning</span>
                        <span class="hk-catalog-meta"><span>~20m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Laundry')">
                        <div class="hk-catalog-icon"><img src="/icons/laundry.webp" alt="Laundry" loading="lazy"></div>
                        <span class="hk-catalog-title">Laundry</span>
                        <span class="hk-catalog-meta"><span>~30m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Kitchen Cleaning')">
                        <div class="hk-catalog-icon"><img src="/icons/kitchen-cleaning.webp" alt="Kitchen Cleaning" loading="lazy"></div>
                        <span class="hk-catalog-title">Kitchen Cleaning</span>
                        <span class="hk-catalog-meta"><span>~35m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Balcony Cleaning')">
                        <div class="hk-catalog-icon"><img src="/icons/balcony.webp" alt="Balcony Cleaning" loading="lazy"></div>
                        <span class="hk-catalog-title">Balcony Cleaning</span>
                        <span class="hk-catalog-meta"><span>~15m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Fan Cleaning')">
                        <div class="hk-catalog-icon"><img src="/icons/fan-cleaning.webp" alt="Fan Cleaning" loading="lazy"></div>
                        <span class="hk-catalog-title">Fan Cleaning</span>
                        <span class="hk-catalog-meta"><span>~10m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Kitchen Cabinet Cleaning')">
                        <div class="hk-catalog-icon"><img src="/icons/kitchen-cabinet-cleaning.webp" alt="Kitchen Cabinet Cleaning" loading="lazy"></div>
                        <span class="hk-catalog-title">Kitchen Cabinet Cleaning</span>
                        <span class="hk-catalog-meta"><span>~35m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Plant Care')">
                        <div class="hk-catalog-icon"><img src="/icons/plant-care.webp" alt="Plant Care" loading="lazy"></div>
                        <span class="hk-catalog-title">Plant Care</span>
                        <span class="hk-catalog-meta"><span>~10m</span><span>Book →</span></span>
                    </button>
                    <button type="button" class="hk-catalog-cell" onclick="window.openBookingWithService('Car Surface Cleaning')">
                        <div class="hk-catalog-icon"><img src="/icons/car-surface-cleaning.webp" alt="Car Surface Cleaning" loading="lazy"></div>
                        <span class="hk-catalog-title">Car Surface Cleaning</span>
                        <span class="hk-catalog-meta"><span>~15m</span><span>Book →</span></span>
                    </button>
                </div>
            </div>
        </section>

        <!-- SECTION 5A: 3D SERVICE RING SHOWCASE (Preserved Signature) -->
        <section id="how-it-works" class="hk-stage" aria-label="Home Keepr services showcase">
            <div class="hk-bg" aria-hidden="true"></div>
            <div class="hk-canvas" id="hkCanvas">
                <div class="hk-stack">
                    <h2 class="hk-h1 l1" id="hkH1a">BOOK TRUSTED HELP</h2>
                    <h2 class="hk-h1 l2" id="hkH1b">IN 15 MINUTES</h2>
                    <p class="hk-sub s1" id="hkSub1"><b>20 vetted home services</b> delivered across Lahore.</p>
                    <a href="javascript:void(0)" onclick="window.openBookingWithService()" class="m-btn hk-cta2" id="hkCta2">
                        <span>Book a service</span>
                        <span class="m-btn__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></span>
                    </a>
                </div>
                <div class="hk-showcase" id="hkShowcase">
                    <div class="hk-ring" id="hkRing"></div>
                </div>
            </div>
        </section>

        <!-- SECTION 5B: 4-STEP HOW IT WORKS (OVERSIZED NUMERALS) -->
        <section id="join" aria-labelledby="join-title">
            <div class="hk-sec-head">
                <h2 class="m-text-2" id="join-title" data-hk-motion="shift">
                    <span class="line">How to</span>
                    <span class="line">book in 4</span>
                </h2>
                <p class="m-text hk-sec-intro">
                    Zero monthly contracts. Choose a time block, stack your chores, verify your Pro's Safety PIN, and pay Cash on Delivery.
                </p>
            </div>
            <ol class="join__steps" data-hk-items=":scope > .join__step">
                <li class="join__step">
                    <p class="join__num">01</p>
                    <h3 class="m-text-3">Pick Duration</h3>
                    <p class="m-text join__text">Select 30m, 1 hr, 1.5 hrs, 2 hrs, or 3 hrs — Instant, Scheduled, or Recurring.</p>
                </li>
                <li class="join__step">
                    <p class="join__num">02</p>
                    <h3 class="m-text-3">Stack Chores</h3>
                    <p class="m-text join__text">Check any combination of the 20 chores within your live minute budget bar.</p>
                </li>
                <li class="join__step">
                    <p class="join__num">03</p>
                    <h3 class="m-text-3">15-Min Dispatch</h3>
                    <p class="m-text join__text">Nearest verified Pro is matched immediately with a 4-digit Doorstep Safety PIN.</p>
                </li>
                <li class="join__step">
                    <p class="join__num">04</p>
                    <h3 class="m-text-3">Cash on Delivery</h3>
                    <p class="m-text join__text">Confirm your PIN on arrival and pay the flat PKR total after the job is spotless.</p>
                </li>
            </ol>
        </section>

        <!-- SECTION 6: LIVE LAHORE COVERAGE TABLE -->
        <section id="coverage" aria-labelledby="coverage-title">
            <div class="hk-sec-head">
                <h2 class="m-text-2" id="coverage-title" data-hk-motion="shift">
                    <span class="line">Lahore</span>
                    <span class="line">coverage</span>
                </h2>
                <p class="m-text hk-sec-intro">
                    Live 15-minute instant hubs and scheduled residential societies across Lahore.
                </p>
            </div>
            <div data-hk-motion="rise" data-hk-enter="92%">
                <table class="fixtures__table m-text">
                    <caption class="visually-hidden">Active Lahore societies and dispatch speeds</caption>
                    <thead class="m-text-6">
                        <tr>
                            <th scope="col">Society</th>
                            <th scope="col">City</th>
                            <th scope="col">Dispatch Mode</th>
                            <th scope="col">Book</th>
                        </tr>
                    </thead>
                    <tbody id="coverageTableBody" data-hk-items=":scope > tr">
                        <tr>
                            <th scope="row" class="m-text-3">DHA Lahore</th>
                            <td>Lahore</td>
                            <td><span class="hk-eta-badge hk-eta-badge--live">15-Min Instant</span></td>
                            <td><button type="button" class="m-link text-sm text-[#111827]" onclick="window.openBookingWithService()">Book →</button></td>
                        </tr>
                        <tr>
                            <th scope="row" class="m-text-3">Bahria Town</th>
                            <td>Lahore</td>
                            <td><span class="hk-eta-badge hk-eta-badge--live">15-Min Instant</span></td>
                            <td><button type="button" class="m-link text-sm text-[#111827]" onclick="window.openBookingWithService()">Book →</button></td>
                        </tr>
                        <tr>
                            <th scope="row" class="m-text-3">Gulberg</th>
                            <td>Lahore</td>
                            <td><span class="hk-eta-badge hk-eta-badge--live">15-Min Instant</span></td>
                            <td><button type="button" class="m-link text-sm text-[#111827]" onclick="window.openBookingWithService()">Book →</button></td>
                        </tr>
                        <tr>
                            <th scope="row" class="m-text-3">Model Town</th>
                            <td>Lahore</td>
                            <td><span class="hk-eta-badge hk-eta-badge--live">15-Min Instant</span></td>
                            <td><button type="button" class="m-link text-sm text-[#111827]" onclick="window.openBookingWithService()">Book →</button></td>
                        </tr>
                        <tr>
                            <th scope="row" class="m-text-3">Johar Town</th>
                            <td>Lahore</td>
                            <td><span class="hk-eta-badge hk-eta-badge--live">15-Min Instant</span></td>
                            <td><button type="button" class="m-link text-sm text-[#111827]" onclick="window.openBookingWithService()">Book →</button></td>
                        </tr>
                        <tr>
                            <th scope="row" class="m-text-3">Wapda Town</th>
                            <td>Lahore</td>
                            <td><span class="hk-eta-badge hk-eta-badge--live">15-Min Instant</span></td>
                            <td><button type="button" class="m-link text-sm text-[#111827]" onclick="window.openBookingWithService()">Book →</button></td>
                        </tr>
                        <tr>
                            <th scope="row" class="m-text-3">Faisal Town</th>
                            <td>Lahore</td>
                            <td><span class="hk-eta-badge hk-eta-badge--live">15-Min Instant</span></td>
                            <td><button type="button" class="m-link text-sm text-[#111827]" onclick="window.openBookingWithService()">Book →</button></td>
                        </tr>
                        <tr>
                            <th scope="row" class="m-text-3">Valencia Town</th>
                            <td>Lahore</td>
                            <td><span class="hk-eta-badge hk-eta-badge--sched">Scheduled</span></td>
                            <td><button type="button" class="m-link text-sm text-[#111827]" onclick="window.openBookingWithService()">Schedule →</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>

        <!-- SECTION 7: TRANSPARENT PKR PRICING — 3-COLUMN EXPANDING FIELD -->
        <section id="pricing" aria-labelledby="pricing-title">
            <div class="hk-sec-head fees__head">
                <h2 class="m-text-2 text-white" id="pricing-title" data-hk-motion="shift">
                    <span class="line">Clear PKR</span>
                    <span class="line">pricing</span>
                </h2>
                <p class="m-text hk-sec-intro hk-sec-intro--on-dark">
                    Flat duration pricing with zero surprise fees. Stack multiple chores in your booked window and pay Cash on Delivery.
                </p>
            </div>

            <div class="fees__stage" id="pricingStage">
                <div class="fees__field fees__field--1" aria-hidden="true"></div>
                <div class="fees__field fees__field--2" aria-hidden="true"></div>
                <div class="fees__field fees__field--3" aria-hidden="true"></div>

                <div class="fees__col fees__col--1" data-tier-code="30m">
                    <p class="m-text-4">Quick Fix · 0.5 hr</p>
                    <p class="fees__price">
                        <span class="fees__amount" data-tier-price>Rs. 450</span>
                        <span class="fees__orig" data-tier-orig>Rs. 650</span>
                    </p>
                    <ul class="fees__list m-text">
                        <li>30-minute express slot</li>
                        <li>Great for utensils or dusting</li>
                        <li>Cash on Delivery · Verified Pro</li>
                    </ul>
                    <button type="button" class="m-btn m-btn--on-accent mt-2" onclick="window.openBookingWithDuration('30m')">
                        <span>Select 0.5 hr</span>
                        <span class="m-btn__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></span>
                    </button>
                </div>

                <div class="fees__col fees__col--2" data-tier-code="1h">
                    <p class="m-text-4 text-[#D52A63]">Most Popular · 1 hr</p>
                    <p class="fees__price">
                        <span class="fees__amount" data-tier-price>Rs. 750</span>
                        <span class="fees__orig" data-tier-orig>Rs. 1,100</span>
                    </p>
                    <ul class="fees__list m-text">
                        <li>60-minute full chore stack</li>
                        <li>Combine sweeping, dishes &amp; prep</li>
                        <li>15-minute instant dispatch</li>
                    </ul>
                    <button type="button" class="m-btn mt-2" onclick="window.openBookingWithDuration('1h')">
                        <span>Select 1 hr</span>
                        <span class="m-btn__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></span>
                    </button>
                </div>

                <div class="fees__col fees__col--3" data-tier-code="2h">
                    <p class="m-text-4">Deep Reset · 2 hrs</p>
                    <p class="fees__price">
                        <span class="fees__amount" data-tier-price>Rs. 1,350</span>
                        <span class="fees__orig" data-tier-orig>Rs. 1,950</span>
                    </p>
                    <ul class="fees__list m-text">
                        <li>120-minute deep home session</li>
                        <li>Kitchen, bathrooms &amp; laundry</li>
                        <li>Use code WELCOME20 for 20% off</li>
                    </ul>
                    <button type="button" class="m-btn mt-2" onclick="window.openBookingWithDuration('2h')">
                        <span>Select 2 hrs</span>
                        <span class="m-btn__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></span>
                    </button>
                </div>
            </div>

            <div class="fees__bursary" data-hk-motion="rise" data-hk-enter="92%">
                <p class="m-text-5 text-white">Need a 1.5 hr (Rs. 1,050), 3 hr (Rs. 1,950), or recurring weekly plan? Customize your exact slot in seconds.</p>
                <button type="button" class="m-btn" onclick="window.openBookingWithService()">
                    <span>Customize Slot</span>
                    <span class="m-btn__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></span>
                </button>
            </div>
        </section>

        <!-- SECTION 8: CLIENT REVIEWS — HIGH-CONTRAST MARQUEE -->
        <section id="reviews" aria-labelledby="reviews-title">
            <div class="hk-sec-head voices__head">
                <h2 class="m-text-2" id="reviews-title" data-hk-motion="shift">
                    <span class="line">Trusted by</span>
                    <span class="line">500+ homes</span>
                </h2>
                <p class="m-text hk-sec-intro">
                    Verified reviews from households across DHA, Bahria Town, Gulberg, Model Town, and Johar Town.
                </p>
            </div>
            <div id="reviewsViewport" class="voices__row">
                <div id="reviewsTrack" class="voices__track" aria-label="Customer testimonials">
                    <article class="voices__card">
                        <blockquote class="m-text-7 voices__quote"><p>“Great value for money. The urgency was handled well without compromising quality. Spotless every time.”</p></blockquote>
                        <p class="m-text-4 voices__who">Ayesha Khan</p>
                        <p class="m-text-6 voices__role">Lahore</p>
                    </article>
                    <article class="voices__card">
                        <blockquote class="m-text-7 voices__quote"><p>“The service was simple and effective. Reached within 15 minutes and met every expectation without hassle.”</p></blockquote>
                        <p class="m-text-4 voices__who">Fatima Tariq</p>
                        <p class="m-text-6 voices__role">Lahore</p>
                    </article>
                    <article class="voices__card">
                        <blockquote class="m-text-7 voices__quote"><p>“My home was left spotless and fresh. Thorough attention to detail and verified polite staff.”</p></blockquote>
                        <p class="m-text-4 voices__who">Bilal Ahmed</p>
                        <p class="m-text-6 voices__role">Lahore</p>
                    </article>
                    <article class="voices__card">
                        <blockquote class="m-text-7 voices__quote"><p>“Preferences are kept as top priority. Task stacking saved our weekend completely. Highly recommended!”</p></blockquote>
                        <p class="m-text-4 voices__who">Zainab Malik</p>
                        <p class="m-text-6 voices__role">Lahore</p>
                    </article>
                </div>
            </div>
        </section>

        <!-- SECTION 9: NATIVE SEMANTIC FAQS -->
        <section id="faqs" aria-labelledby="faqs-title">
            <div class="faq__inner">
                <div class="hk-sec-head mb-0">
                    <h2 class="m-text-2" id="faqs-title" data-hk-motion="shift">
                        <span class="line">Questions</span>
                        <span class="line">answered</span>
                    </h2>
                    <p class="m-text hk-sec-intro">
                        Everything you need to know about Home Keepr dispatch, verification, task stacking, and COD billing.
                    </p>
                </div>

                <div class="faq__list" data-hk-items=":scope > .faq__item">
                    <details class="faq__item" data-hk-motion="rise" data-hk-enter="92%" open>
                        <summary class="faq__q">
                            <span class="m-text-7">What is Home Keepr?</span>
                            <span class="faq__icon" aria-hidden="true"><svg viewBox="0 0 14 14"><path d="M7 1v12M1 7h12"/></svg></span>
                        </summary>
                        <p class="m-text faq__a">Home Keepr is an on-demand, instant house help platform. You can book background-verified professionals for hourly chores (30 minutes to 3 hours) such as dishes, sweeping, kitchen prep, and ironing without monthly contracts.</p>
                    </details>
                    <details class="faq__item" data-hk-motion="rise" data-hk-enter="92%">
                        <summary class="faq__q">
                            <span class="m-text-7">Are Home Keepr Professionals background-verified?</span>
                            <span class="faq__icon" aria-hidden="true"><svg viewBox="0 0 14 14"><path d="M7 1v12M1 7h12"/></svg></span>
                        </summary>
                        <p class="m-text faq__a">Yes. Every single professional undergoes strict biometric CNIC identity verification, police verification, and hands-on training before being onboarded.</p>
                    </details>
                    <details class="faq__item" data-hk-motion="rise" data-hk-enter="92%">
                        <summary class="faq__q">
                            <span class="m-text-7">How quickly can a professional reach my home?</span>
                            <span class="faq__icon" aria-hidden="true"><svg viewBox="0 0 14 14"><path d="M7 1v12M1 7h12"/></svg></span>
                        </summary>
                        <p class="m-text faq__a">In active service clusters across all 12 live Lahore societies, a Home Keepr Pro typically arrives at your doorstep within 15 minutes of instant booking.</p>
                    </details>
                    <details class="faq__item" data-hk-motion="rise" data-hk-enter="92%">
                        <summary class="faq__q">
                            <span class="m-text-7">Can I stack multiple chores into one booking?</span>
                            <span class="faq__icon" aria-hidden="true"><svg viewBox="0 0 14 14"><path d="M7 1v12M1 7h12"/></svg></span>
                        </summary>
                        <p class="m-text faq__a">Yes! With Task Stacking, you can select any combination of chores (e.g. washing dishes, sweeping &amp; mopping, and vegetable prep) within your booked time block at no additional charge.</p>
                    </details>
                    <details class="faq__item" data-hk-motion="rise" data-hk-enter="92%">
                        <summary class="faq__q">
                            <span class="m-text-7">What payment methods are supported?</span>
                            <span class="faq__icon" aria-hidden="true"><svg viewBox="0 0 14 14"><path d="M7 1v12M1 7h12"/></svg></span>
                        </summary>
                        <p class="m-text faq__a">We support Cash on Delivery (COD) right at your doorstep after your booking is completed, with promo codes like WELCOME20 applied upfront.</p>
                    </details>
                </div>
            </div>
        </section>

        <!-- SECTION 10: DRIFTING POSTER CLOSING BAND + INLINE LOCALITY REQUEST -->
        <section id="closing-cta" aria-labelledby="closing-title">
            <h2 class="contact__rows" id="closing-title">
                <span class="contact__row contact__row--1" style="--len:20"><span class="contact__text">Need house help now.</span></span>
                <span class="contact__row contact__row--2" style="--len:16"><span class="contact__text">15 minutes away.</span></span>
                <span class="contact__row contact__row--3" style="--len:15"><span class="contact__text">Book in Lahore.</span></span>
            </h2>

            <div class="contact__body">
                <form id="closingLocalityForm" class="contact__form">
                    <div>
                        <h3 class="m-text-3 text-white">Request your Lahore society</h3>
                        <p class="m-text-6 text-[#A7A194] mt-1">Don't see your society live for 15-minute dispatch? Drop your area and we'll launch there next.</p>
                    </div>
                    <div class="contact__fields">
                        <label class="m-field">
                            <span class="m-field__label">Area / Society Name</span>
                            <input class="m-field__input" id="closingAreaInput" type="text" placeholder="e.g. Lake City, Askari 9" required>
                        </label>
                        <label class="m-field">
                            <span class="m-field__label">Your Name</span>
                            <input class="m-field__input" id="closingNameInput" type="text" placeholder="Full Name" required>
                        </label>
                        <label class="m-field">
                            <span class="m-field__label">Phone Number</span>
                            <input class="m-field__input" id="closingPhoneInput" type="tel" placeholder="+92 300 1234567" required>
                        </label>
                        <label class="m-field">
                            <span class="m-field__label">Email (optional)</span>
                            <input class="m-field__input" id="closingEmailInput" type="email" placeholder="you@example.com">
                        </label>
                    </div>
                    <button type="submit" class="m-btn">
                        <span>Request Locality</span>
                        <span class="m-btn__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></span>
                    </button>
                    <p id="closingLocalityFeedback" class="m-text-6 hidden" role="status"></p>
                </form>

                <div class="contact__info">
                    <div>
                        <p class="m-text-4 contact__label">Instant Booking</p>
                        <p class="m-text text-[#FAF8F5] mb-4">Already in a live cluster? Skip the waitlist and dispatch a verified Pro in 15 minutes.</p>
                        <button type="button" class="m-btn" onclick="window.openBookingWithService()">
                            <span>Open Booking Cart</span>
                            <span class="m-btn__mark" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></span>
                        </button>
                    </div>
                    <div>
                        <p class="m-text-4 contact__label">Talk to us</p>
                        <p class="m-text"><a class="m-link text-[#2AB9D5]" href="mailto:help@homekeepr.com">help@homekeepr.com</a></p>
                        <p class="m-text mt-1"><a class="m-link text-[#FAF8F5]" href="mailto:careers@homekeepr.com">careers@homekeepr.com</a></p>
                    </div>
                    <div>
                        <p class="m-text-4 contact__label">Service Hours</p>
                        <ul class="m-text text-[#A7A194]">
                            <li>Monday to Sunday, 07:00 AM to 10:00 PM</li>
                            <li>Instant Dispatch SLA: ~15 mins in live clusters</li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <!-- SECTION 11: FOOTER WITH GIANT EDGE-TO-EDGE WORDMARK -->
    <footer id="footer">
        <div class="grid grid-cols-2 md:grid-cols-5 gap-10 md:gap-8">
            <div class="col-span-2 md:col-span-1" data-hk-motion="rise" data-hk-enter="92%">
                <a class="inline-flex items-center" aria-label="Home Keepr home" href="/">
                    <img alt="Home Keepr" src="/brand/Logo.png" class="h-9 w-auto object-contain brightness-0 invert">
                </a>
                <p class="mt-5 text-sm text-[#A7A194] leading-relaxed">Feel free to reach us at:</p>
                <a href="mailto:help@homekeepr.com" class="m-link-2 text-sm text-[#2AB9D5] mt-1">help@homekeepr.com</a>
                <p class="mt-4 text-sm text-[#A7A194]">Careers:</p>
                <a href="mailto:careers@homekeepr.com" class="m-link-2 text-sm text-[#2AB9D5] mt-1">careers@homekeepr.com</a>
            </div>

            <div data-hk-motion="rise" data-hk-enter="92%">
                <h4 class="text-xs font-bold text-[#A7A194] uppercase tracking-widest mb-4">Support</h4>
                <ul class="space-y-2.5 text-sm text-[#FAF8F5]">
                    <li><a href="#closing-cta" class="m-link-2 hover:text-[#D52A63]">Contact Us</a></li>
                    <li><a href="#faqs" class="m-link-2 hover:text-[#D52A63]">Frequently Asked Questions</a></li>
                    <li><a href="/account" class="m-link-2 hover:text-[#D52A63]">My Bookings</a></li>
                    <li><a href="#faqs" class="m-link-2 hover:text-[#D52A63]">Delete Account</a></li>
                </ul>
            </div>

            <div data-hk-motion="rise" data-hk-enter="92%">
                <h4 class="text-xs font-bold text-[#A7A194] uppercase tracking-widest mb-4">Company</h4>
                <ul class="space-y-2.5 text-sm text-[#FAF8F5]">
                    <li><a href="#why-us" class="m-link-2 hover:text-[#D52A63]">Our Promise</a></li>
                    <li><a href="#pricing" class="m-link-2 hover:text-[#D52A63]">PKR Pricing</a></li>
                    <li><a href="javascript:void(0)" onclick="window.openLocalityModal()" class="m-link-2 hover:text-[#D52A63]">Request Locality</a></li>
                </ul>
            </div>

            <div data-hk-motion="rise" data-hk-enter="92%">
                <h4 class="text-xs font-bold text-[#A7A194] uppercase tracking-widest mb-4">Legal</h4>
                <ul class="space-y-2.5 text-sm text-[#FAF8F5]">
                    <li><a href="#legal" class="m-link-2 hover:text-[#D52A63]">Terms &amp; Conditions</a></li>
                    <li><a href="#legal" class="m-link-2 hover:text-[#D52A63]">Privacy Policy</a></li>
                    <li><a href="#legal" class="m-link-2 hover:text-[#D52A63]">Cancellation Policy</a></li>
                </ul>
            </div>

            <div data-hk-motion="rise" data-hk-enter="92%">
                <h4 class="text-xs font-bold text-[#A7A194] uppercase tracking-widest mb-4">Press</h4>
                <ul class="space-y-2.5 text-sm text-[#FAF8F5]">
                    <li><a href="mailto:press@homekeepr.com" class="m-link-2 text-[#2AB9D5]">press@homekeepr.com</a></li>
                    <li><a href="#press" class="m-link-2 hover:text-[#D52A63]">Press Kit</a></li>
                </ul>
            </div>
        </div>

        <!-- All Services & Cities Lists -->
        <div class="mt-12 pt-12 border-t border-white/15 grid md:grid-cols-2 gap-10 md:gap-14">
            <div>
                <h4 class="text-xs font-bold text-[#A7A194] uppercase tracking-widest mb-5">All services</h4>
                <ul class="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#A7A194]">
                    <li><a href="#services" class="m-link-2 hover:text-white">Hourly bookings</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Bathroom Cleaning</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Fridge Cleaning</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Packing or Unpacking</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Utensils</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Kitchen Prep</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Dusting &amp; Wiping</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Sweeping &amp; Mopping</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Pre-Party Express Clean</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Complete Wardrobe Cleaning</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">After-Party Express Clean</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Ironing &amp; Folding</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Window Cleaning</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Laundry</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Kitchen Cleaning</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Balcony Cleaning</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Fan Cleaning</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Kitchen Cabinet Cleaning</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Plant Care</a></li>
                    <li><a href="#services" class="m-link-2 hover:text-white">Car Surface Cleaning</a></li>
                </ul>
            </div>
            <div id="societies-list">
                <h4 class="text-xs font-bold text-[#A7A194] uppercase tracking-widest mb-5">Societies we serve</h4>
                <ul class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs text-[#A7A194]">
                    <li><a href="#coverage" class="m-link-2 hover:text-white">DHA Lahore</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Bahria Town</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Canal Garden</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Gulberg</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Model Town</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Johar Town</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Wapda Town</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Valencia Town</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Lake City</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Askari 10 &amp; 11</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Cavalry Ground</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Garden Town</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Faisal Town</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">EME Society</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Paragon City</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">State Life</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">LDA Avenue</a></li>
                    <li><a href="#coverage" class="m-link-2 hover:text-white">Pak Arab</a></li>
                </ul>
            </div>
        </div>

        <p class="footer__mark" aria-hidden="true" style="--len:9">HomeKeepr</p>

        <div class="mt-8 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between text-xs text-[#A7A194] gap-4">
            <p>© 2026 Home Keepr Technologies. All rights reserved.</p>
            <div class="flex gap-6">
                <a href="#privacy" class="m-link-2 hover:text-white">Privacy Policy</a>
                <a href="#terms" class="m-link-2 hover:text-white">Terms of Service</a>
            </div>
        </div>
    </footer>

    <!-- Interactive Booking Cart Modal (Preserved Functional Contract) -->
    <div id="bookingModal" class="modal-overlay">
        <div class="modal-card">
            <div class="p-4 sm:p-5 border-b border-[#e5e7eb] flex items-center justify-between bg-[#f9fafb]">
                <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-full bg-[#D52A63]/10 flex items-center justify-center text-[#D52A63]">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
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

            <form id="bookingForm" class="p-4 sm:p-6 overflow-y-auto space-y-5">
                <div id="modalAuthBar" class="p-3 rounded-xl bg-[#f9fafb] border border-[#e5e7eb] flex items-center justify-between gap-3 text-xs">
                    <span class="text-gray-600">Sign in with Google to save bookings &amp; track in <b>/account</b></span>
                    <a href="/api/auth/google?returnTo=/" class="btn-google-compact shrink-0">
                        <span class="g-badge">
                            <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.21 24 12 24Z"/><path fill="#FBBC05" d="M5.03 14.02c-.25-.73-.39-1.52-.39-2.32s.14-1.59.39-2.32V6.24H1.03C.37 7.55 0 9.03 0 11.7s.37 4.15 1.03 5.46l4-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 7.04l4 3.14c.98-2.94 3.73-5.43 6.97-5.43Z"/></svg>
                        </span>
                        <span>Continue with Google</span>
                    </a>
                </div>

                <div>
                    <div class="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-[#f3f4f6] border border-[#e5e7eb]">
                        <button type="button" id="modeInstant" class="py-2 rounded-full text-xs font-bold transition-all bg-[#111827] text-white shadow-sm">Instant (15m)</button>
                        <button type="button" id="modeSchedule" class="py-2 rounded-full text-xs font-bold transition-all text-gray-600 hover:text-[#111827]">Scheduled</button>
                        <button type="button" id="modeRecurring" class="py-2 rounded-full text-xs font-bold transition-all text-gray-600 hover:text-[#111827]">Recurring</button>
                    </div>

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

                <div>
                    <div class="flex items-center justify-between mb-2">
                        <label class="text-xs font-bold uppercase tracking-wider text-[#111827]">1. Select Duration (PKR)</label>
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

                <div>
                    <div class="flex items-center justify-between mb-1.5">
                        <label class="text-xs font-bold uppercase tracking-wider text-[#111827]">2. Stack Chores</label>
                        <span id="modalBudgetBadge" class="text-[11px] font-bold text-[#2AB9D5] bg-[#2AB9D5]/10 px-2.5 py-0.5 rounded-full">Used 40 / 60m · 20m left</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-[#f3f4f6] overflow-hidden mb-2.5">
                        <div id="modalBudgetBar" class="h-full bg-[#D52A63] transition-all duration-200" style="width: 66%;"></div>
                    </div>
                    <div id="modalServicesGrid" class="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1 text-xs"></div>
                </div>

                <div class="space-y-2.5">
                    <label class="block text-xs font-bold uppercase tracking-wider text-[#111827]">3. Lahore Society, Address &amp; Contact</label>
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

                <div class="space-y-2">
                    <div class="flex gap-2">
                        <input type="text" id="couponCodeInput" placeholder="Promo code (e.g. WELCOME20)" class="flex-1 text-xs p-2.5 rounded-xl border border-[#e5e7eb] uppercase focus:border-[#D52A63] focus:outline-none">
                        <button type="button" id="applyCouponBtn" class="px-4 py-2 rounded-xl text-xs font-bold border border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white transition-colors">Apply</button>
                    </div>
                    <div id="couponQuickChips" class="flex flex-wrap items-center gap-1.5 text-[11px]"></div>
                    <p id="couponFeedback" class="text-[11px] hidden"></p>
                </div>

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

                <button type="submit" id="confirmBookingBtn" class="w-full btn-primary py-3.5 text-sm font-bold shadow-lg">
                    Confirm Booking · Rs. 750 (COD)
                </button>
            </form>

            <!-- Modal View 2: Live Dispatch & Safety PIN Tracker -->
            <div id="dispatchView" class="p-6 hidden text-center space-y-5 overflow-y-auto">
                <div class="w-16 h-16 mx-auto rounded-full bg-[#2AB9D5]/10 text-[#2AB9D5] flex items-center justify-center">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <div>
                    <span id="dispatchStatusBadge" class="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#2AB9D5]/10 text-[#2AB9D5] mb-2">ASSIGNED</span>
                    <h3 class="text-2xl font-bold text-[#111827]">Your Pro is Confirmed!</h3>
                    <p class="text-xs text-gray-500 mt-1">Order ID: <span id="dispatchOrderId" class="font-mono font-bold text-gray-800">HK-000000</span></p>
                </div>

                <div class="p-4 rounded-2xl border border-[#e5e7eb] bg-[#f9fafb] text-left flex items-center gap-4">
                    <img id="dispatchProPhoto" src="/brand/Character.png" alt="Verified Pro" class="w-14 h-14 rounded-full object-cover bg-[#D52A63]/10 shrink-0">
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-2">
                            <h4 id="dispatchProName" class="font-bold text-base text-[#111827] truncate">Sadia Bibi</h4>
                            <span id="dispatchEtaBadge" class="text-xs font-bold text-[#2AB9D5] shrink-0">~15 mins ETA</span>
                        </div>
                        <p id="dispatchProRating" class="text-xs text-gray-600">4.96 ★ (540+ jobs completed)</p>
                        <span id="dispatchProBadge" class="inline-block mt-1 text-[10px] font-semibold text-[#D52A63] bg-[#D52A63]/10 px-2 py-0.5 rounded-full">CNIC &amp; Police Background Verified</span>
                    </div>
                </div>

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
                    <a href="/account" class="btn-primary py-2.5 text-xs font-bold">Track in My Bookings</a>
                    <button type="button" id="closeDispatchBtn" class="btn-outline py-2.5 text-xs font-bold">Done</button>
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

    <script src="/js/main.js"></script>
</body>
</html>
"""

with open("public/index.html", "w", encoding="utf-8") as out:
    out.write(html)
print("Synchronized build_pronto_aligned.py successfully")
