require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { ensureAuthSchema } = require('../src/lib/authSchema');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Home Keepr Neon database...');

  // 1. Duration Plans (Pronto-style PKR pricing with strikethrough savings)
  const plans = [
    { code: '30m',  label: '0.5 hr',  minutes: 30,  originalPricePkr: 650,  pricePkr: 450,  sortOrder: 1 },
    { code: '1h',   label: '1 hr',    minutes: 60,  originalPricePkr: 1100, pricePkr: 750,  sortOrder: 2 },
    { code: '1.5h', label: '1.5 hrs', minutes: 90,  originalPricePkr: 1500, pricePkr: 1050, sortOrder: 3 },
    { code: '2h',   label: '2 hrs',   minutes: 120, originalPricePkr: 1950, pricePkr: 1350, sortOrder: 4 },
    { code: '3h',   label: '3 hrs',   minutes: 180, originalPricePkr: 2800, pricePkr: 1950, sortOrder: 5 },
  ];

  for (const p of plans) {
    await prisma.durationPlan.upsert({
      where: { code: p.code },
      update: p,
      create: p,
    });
  }

  // 2. All 20 Home Keepr Services (tuned realistic estimatedMinutes so 0.5h/1h/1.5h/2h/3h budget stacking works naturally)
  const services = [
    { name: 'Hourly bookings',            slug: 'hourly-bookings',            iconUrl: '/icons/hourly-bookings.webp',            category: 'General',  estimatedMinutes: 30, sortOrder: 1 },
    { name: 'Bathroom Cleaning',          slug: 'bathroom-cleaning',          iconUrl: '/icons/bathroom-surface-cleaning.webp',  category: 'Cleaning', estimatedMinutes: 25, sortOrder: 2 },
    { name: 'Fridge Cleaning',            slug: 'fridge-cleaning',            iconUrl: '/icons/fridge-surface-cleaning.webp',    category: 'Kitchen',  estimatedMinutes: 20, sortOrder: 3 },
    { name: 'Packing or Unpacking',       slug: 'packing-unpacking',          iconUrl: '/icons/packing-unpacking.webp',          category: 'Organize', estimatedMinutes: 40, sortOrder: 4 },
    { name: 'Utensils',                   slug: 'utensils',                   iconUrl: '/icons/utensils.webp',                   category: 'Kitchen',  estimatedMinutes: 20, sortOrder: 5 },
    { name: 'Kitchen Prep',               slug: 'kitchen-prep',               iconUrl: '/icons/kitchen-prep.webp',               category: 'Kitchen',  estimatedMinutes: 20, sortOrder: 6 },
    { name: 'Dusting & Wiping',           slug: 'dusting-wiping',             iconUrl: '/icons/dusting.webp',                    category: 'Cleaning', estimatedMinutes: 20, sortOrder: 7 },
    { name: 'Sweeping & Mopping',         slug: 'sweeping-mopping',           iconUrl: '/icons/sweeping-mopping.webp',           category: 'Cleaning', estimatedMinutes: 25, sortOrder: 8 },
    { name: 'Pre-Party Express Clean',    slug: 'pre-party-express-clean',    iconUrl: '/icons/pre-party-express-clean.webp',    category: 'Express',  estimatedMinutes: 45, sortOrder: 9 },
    { name: 'Complete Wardrobe Cleaning', slug: 'complete-wardrobe-cleaning', iconUrl: '/icons/complete-wardrobe-cleaning.webp', category: 'Organize', estimatedMinutes: 45, sortOrder: 10 },
    { name: 'After-Party Express Clean',  slug: 'after-party-express-clean',  iconUrl: '/icons/after-party-express-clean.webp',  category: 'Express',  estimatedMinutes: 50, sortOrder: 11 },
    { name: 'Ironing & Folding',          slug: 'ironing-folding',            iconUrl: '/icons/ironing-folding.webp',            category: 'Laundry',  estimatedMinutes: 30, sortOrder: 12 },
    { name: 'Window Cleaning',            slug: 'window-cleaning',            iconUrl: '/icons/window.webp',                     category: 'Cleaning', estimatedMinutes: 20, sortOrder: 13 },
    { name: 'Laundry',                    slug: 'laundry',                    iconUrl: '/icons/laundry.webp',                    category: 'Laundry',  estimatedMinutes: 30, sortOrder: 14 },
    { name: 'Kitchen Cleaning',           slug: 'kitchen-cleaning',           iconUrl: '/icons/kitchen-cleaning.webp',           category: 'Kitchen',  estimatedMinutes: 35, sortOrder: 15 },
    { name: 'Balcony Cleaning',           slug: 'balcony-cleaning',           iconUrl: '/icons/balcony.webp',                    category: 'Outdoor',  estimatedMinutes: 15, sortOrder: 16 },
    { name: 'Fan Cleaning',               slug: 'fan-cleaning',               iconUrl: '/icons/fan-cleaning.webp',               category: 'Cleaning', estimatedMinutes: 10, sortOrder: 17 },
    { name: 'Kitchen Cabinet Cleaning',   slug: 'kitchen-cabinet-cleaning',   iconUrl: '/icons/kitchen-cabinet-cleaning.webp',   category: 'Kitchen',  estimatedMinutes: 35, sortOrder: 18 },
    { name: 'Plant Care',                 slug: 'plant-care',                 iconUrl: '/icons/plant-care.webp',                 category: 'Outdoor',  estimatedMinutes: 10, sortOrder: 19 },
    { name: 'Car Surface Cleaning',       slug: 'car-surface-cleaning',       iconUrl: '/icons/car-surface-cleaning.webp',       category: 'Outdoor',  estimatedMinutes: 15, sortOrder: 20 },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
  }

  // 3. 18 Lahore Societies
  const societies = [
    { name: 'DHA Lahore',       slug: 'dha-lahore',      isLive: true,  logoUrl: '/brand/dha-lahore.png',              sortOrder: 1 },
    { name: 'Bahria Town',      slug: 'bahria-town',     isLive: true,  logoUrl: '/brand/bahria-town.png',             sortOrder: 2 },
    { name: 'Canal Garden',     slug: 'canal-garden',    isLive: true,  logoUrl: null,                                  sortOrder: 3 },
    { name: 'Gulberg',          slug: 'gulberg',         isLive: true,  logoUrl: '/brand/societies/gulberg.png',       sortOrder: 4 },
    { name: 'Model Town',       slug: 'model-town',      isLive: true,  logoUrl: '/brand/societies/model-town.png',    sortOrder: 5 },
    { name: 'Johar Town',       slug: 'johar-town',      isLive: true,  logoUrl: null,                                  sortOrder: 6 },
    { name: 'Wapda Town',       slug: 'wapda-town',      isLive: true,  logoUrl: '/brand/societies/wapda-town.png',    sortOrder: 7 },
    { name: 'Valencia Town',    slug: 'valencia-town',   isLive: false, logoUrl: null,                                  sortOrder: 8 },
    { name: 'Lake City',        slug: 'lake-city',       isLive: false, logoUrl: null,                                  sortOrder: 9 },
    { name: 'Askari 10 & 11',   slug: 'askari-10-11',    isLive: true,  logoUrl: null,                                  sortOrder: 10 },
    { name: 'Cavalry Ground',   slug: 'cavalry-ground',  isLive: true,  logoUrl: null,                                  sortOrder: 11 },
    { name: 'Garden Town',      slug: 'garden-town',     isLive: false, logoUrl: null,                                  sortOrder: 12 },
    { name: 'Faisal Town',      slug: 'faisal-town',     isLive: true,  logoUrl: '/brand/societies/faisal-town.png',   sortOrder: 13 },
    { name: 'EME Society',      slug: 'eme-society',     isLive: false, logoUrl: null,                                  sortOrder: 14 },
    { name: 'Paragon City',     slug: 'paragon-city',    isLive: true,  logoUrl: '/brand/societies/paragon-city.png',  sortOrder: 15 },
    { name: 'State Life',       slug: 'state-life',      isLive: false, logoUrl: null,                                  sortOrder: 16 },
    { name: 'LDA Avenue',       slug: 'lda-avenue',      isLive: true,  logoUrl: '/brand/societies/lda-avenue.png',    sortOrder: 17 },
    { name: 'Pak Arab',         slug: 'pak-arab',        isLive: false, logoUrl: null,                                  sortOrder: 18 },
  ];

  const societyMap = {};
  for (const soc of societies) {
    const rec = await prisma.society.upsert({
      where: { slug: soc.slug },
      update: soc,
      create: soc,
    });
    societyMap[soc.slug] = rec.id;
  }

  // 4. Verified Pakistani Professionals
  const pros = [
    { fullName: 'Sadia Bibi',      phone: '+923001112201', verificationStatus: 'VERIFIED', societyId: societyMap['dha-lahore'],   availability: 'ONLINE', ratingAvg: 4.96, jobsCompleted: 540, photoUrl: '/brand/Character.png' },
    { fullName: 'Ayesha Parveen',  phone: '+923001112202', verificationStatus: 'VERIFIED', societyId: societyMap['bahria-town'],  availability: 'ONLINE', ratingAvg: 4.94, jobsCompleted: 485, photoUrl: '/brand/Character.png' },
    { fullName: 'Noreen Akhtar',   phone: '+923001112203', verificationStatus: 'VERIFIED', societyId: societyMap['canal-garden'], availability: 'ONLINE', ratingAvg: 4.98, jobsCompleted: 615, photoUrl: '/brand/Character.png' },
    { fullName: 'Bushra Tariq',    phone: '+923001112204', verificationStatus: 'VERIFIED', societyId: societyMap['gulberg'],      availability: 'ONLINE', ratingAvg: 4.91, jobsCompleted: 390, photoUrl: '/brand/Character.png' },
    { fullName: 'Shumaila Nawaz',  phone: '+923001112205', verificationStatus: 'VERIFIED', societyId: societyMap['model-town'],   availability: 'ONLINE', ratingAvg: 4.93, jobsCompleted: 430, photoUrl: '/brand/Character.png' },
    { fullName: 'Farah Jabeen',    phone: '+923001112206', verificationStatus: 'VERIFIED', societyId: societyMap['johar-town'],   availability: 'ONLINE', ratingAvg: 4.95, jobsCompleted: 510, photoUrl: '/brand/Character.png' },
  ];

  for (const pro of pros) {
    await prisma.professional.upsert({
      where: { phone: pro.phone },
      update: pro,
      create: pro,
    });
  }

  // 5. Coupons
  const coupons = [
    { code: 'WELCOME20', title: '20% off on your first booking (up to Rs. 300)', discountType: 'PERCENT', value: 20,  minOrderPkr: 450, maxDiscountPkr: 300, isActive: true },
    { code: 'LAHORE150', title: 'Flat Rs. 150 off on 1+ hour bookings',          discountType: 'FLAT',    value: 150, minOrderPkr: 750, maxDiscountPkr: 150, isActive: true },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }

  // 6. Seed 16 Approved Featured Reviews if empty
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    const seedReviews = [
      { authorName: 'Ayesha Khan',    comment: 'I’d say it was great value for money. The urgency was handled well, without compromising quality. Really satisfied with the experience.' },
      { authorName: 'Fatima Tariq',   comment: 'The service was simple and effective. It met my expectations without any hassle. Good overall experience.' },
      { authorName: 'Bilal Ahmed',    comment: 'Great work, my home was left spotless and fresh. The cleaning was thorough, and I appreciated the attention to detail. I’ll recommend it.' },
      { authorName: 'Zainab Malik',   comment: 'The services have definitely improved from the first time. Preferences are kept as top priority. Thank you for making our lives easier!' },
      { authorName: 'Sana Sheikh',    comment: 'Seamless experience from booking to completion. The staff was courteous, punctual, and did a fantastic job.' },
      { authorName: 'Usman Javed',    comment: 'Really liked your service, it was smooth, efficient, and just what I needed. Would definitely recommend to others.' },
      { authorName: 'Maryam Noor',    comment: 'Absolutely excellent service! The team was prompt and professional throughout. Would love to use it again.' },
      { authorName: 'Hina Siddiqui',  comment: 'Really impressive compared to other platforms. The service was reliable and professional. Communication was clear and fast!' },
      { authorName: 'Hamza Raza',     comment: 'Booked an instant 1-hour slot before guests arrived and the helper reached right on time. Kitchen and lounge were spotless.' },
      { authorName: 'Amna Farooq',    comment: 'Having verified professionals gives huge peace of mind for our family. The uniform and punctuality really stand out.' },
      { authorName: 'Saad Mahmood',   comment: 'Stacking dishes, dusting, and ironing in a single hourly booking saved me an entire Sunday. Very fair pricing.' },
      { authorName: 'Mahnoor Ali',    comment: 'Used Home Keepr for fridge and kitchen cabinet cleaning. Everything was organized neatly and zero mess was left behind.' },
      { authorName: 'Tariq Mehmood',  comment: 'Our regular house help was on leave for a week and Home Keepr filled the gap effortlessly. Will keep using weekly.' },
      { authorName: 'Nida Kamran',    comment: 'Super easy booking flow and very respectful staff. The bathroom and window cleaning exceeded my expectations.' },
      { authorName: 'Omar Farhan',    comment: 'Arrived in 14 minutes flat! Really helpful for working professionals who need reliable upkeep on short notice.' },
      { authorName: 'Rabia Asif',     comment: 'Clean, polite, and thorough every single time. Easily the most dependable home care service in Lahore.' },
    ];
    await prisma.review.createMany({
      data: seedReviews.map(r => ({
        authorName: r.authorName,
        cityLabel: 'Lahore',
        rating: 5,
        comment: r.comment,
        isApproved: true,
        isFeatured: true,
      })),
    });
  }

  await ensureAuthSchema();

  console.log('Seed complete!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
