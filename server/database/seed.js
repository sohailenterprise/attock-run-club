require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const ApiKey = require('../src/models/ApiKey');
const Event = require('../src/models/Event');
const Result = require('../src/models/Result');
const WeeklyRun = require('../src/models/WeeklyRun');
const Adventure = require('../src/models/Adventure');
const PhotoAlbum = require('../src/models/PhotoAlbum');
const Product = require('../src/models/Product');
const BlogPost = require('../src/models/BlogPost');
const RegistrationOrder = require('../src/models/RegistrationOrder');
const { timeToSeconds } = require('../src/utils/helpers');

const IMG = {
  marathon: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80',
  bridge: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=1200&q=80',
  trail: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=80',
  pack: 'https://images.unsplash.com/photo-1502224562085-639556652f33?auto=format&fit=crop&w=1200&q=80',
  finish: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=1200&q=80',
  jersey: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
  jacket: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
  cap: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=80',
  belt: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
};

async function seedDatabase() {
  await Promise.all([
    User.deleteMany({}),
    ApiKey.deleteMany({}),
    Event.deleteMany({}),
    Result.deleteMany({}),
    WeeklyRun.deleteMany({}),
    Adventure.deleteMany({}),
    PhotoAlbum.deleteMany({}),
    Product.deleteMany({}),
    BlogPost.deleteMany({}),
    RegistrationOrder.deleteMany({}),
  ]);

  const [adminHash, orgHash, runnerHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Org@123', 10),
    bcrypt.hash('Runner@123', 10),
  ]);

  const adminUser = await User.create({
    name: 'Hamza Tariq (ARC Admin)',
    email: 'admin@attockrunclub.pk',
    passwordHash: adminHash,
    role: 'admin',
    city: 'Attock',
    clubBadge: 'Attock Club • Founder',
    totalKm: 1240.5,
    weeklyCurrentKm: 34.2,
    weeklyGoalKm: 40,
    weeklyWorkoutsCompleted: 4,
    weeklyWorkoutsTarget: 5,
    followersCount: 312,
    followingCount: 94,
    level: 'Ultra Lv. 9',
    badges: ['Attock Marathon Finisher', 'Club Founder', '1000 KM Club'],
  });

  const orgUser = await User.create({
    name: 'Zainab Malik (Race Director)',
    email: 'organizer@attockrunclub.pk',
    passwordHash: orgHash,
    role: 'organizer',
    city: 'Kamra Cantt',
    clubBadge: 'Kamra Pacers',
    totalKm: 865.0,
    weeklyCurrentKm: 26.5,
    weeklyGoalKm: 35,
    weeklyWorkoutsCompleted: 4,
    weeklyWorkoutsTarget: 5,
    followersCount: 198,
    followingCount: 72,
    level: 'Pacer Lv. 7',
    badges: ['Kamra Pacer', '21.1K Sub-1:45'],
  });

  const demoRunner = await User.create({
    name: 'Sohail Ahmed',
    email: 'runner@attockrunclub.pk',
    passwordHash: runnerHash,
    role: 'runner',
    city: 'Attock',
    clubBadge: 'Attock Club',
    totalKm: 312.4,
    weeklyCurrentKm: 18.4,
    weeklyGoalKm: 30,
    weeklyWorkoutsCompleted: 3,
    weeklyWorkoutsTarget: 5,
    followersCount: 64,
    followingCount: 41,
    level: 'Pacer Lv. 4',
    badges: ['First 5K', 'Attock Khurd Bridge', 'Kamra Dawn Runner'],
  });

  const sampleRunners = await User.insertMany([
    {
      name: 'Bilal Khan',
      email: 'bilal@attockrunclub.pk',
      passwordHash: runnerHash,
      role: 'runner',
      city: 'Kamra Cantt',
      totalKm: 540.2,
      weeklyCurrentKm: 28.0,
      level: 'Pacer Lv. 6',
    },
    {
      name: 'Ayesha Siddiqui',
      email: 'ayesha@attockrunclub.pk',
      passwordHash: runnerHash,
      role: 'runner',
      city: 'Hazro',
      totalKm: 425.8,
      weeklyCurrentKm: 22.5,
      level: 'Trail Lv. 5',
    },
    {
      name: 'Usman Farooq',
      email: 'usman@attockrunclub.pk',
      passwordHash: runnerHash,
      role: 'runner',
      city: 'Hasan Abdal',
      totalKm: 389.0,
      weeklyCurrentKm: 19.2,
      level: 'Pacer Lv. 5',
    },
    {
      name: 'Fatima Noor',
      email: 'fatima@attockrunclub.pk',
      passwordHash: runnerHash,
      role: 'runner',
      city: 'Attock Khurd',
      totalKm: 298.6,
      weeklyCurrentKm: 16.0,
      level: 'Trail Lv. 4',
    },
    {
      name: 'Saad Mehmood',
      email: 'saad@attockrunclub.pk',
      passwordHash: runnerHash,
      role: 'runner',
      city: 'Ghazi Barotha',
      totalKm: 615.3,
      weeklyCurrentKm: 31.0,
      level: 'Marathon Lv. 7',
    },
    {
      name: 'Hira Javed',
      email: 'hira@attockrunclub.pk',
      passwordHash: runnerHash,
      role: 'runner',
      city: 'Attock',
      totalKm: 245.0,
      weeklyCurrentKm: 14.5,
      level: 'Starter Lv. 3',
    },
  ]);

  await ApiKey.insertMany([
    {
      keyValue: 'arc-admin-key-999',
      userId: adminUser._id,
      label: 'Admin Master Key',
      role: 'admin',
      maxRows: 500,
      creditsLimit: 1000,
      creditsUsed: 12,
      status: 'active',
    },
    {
      keyValue: 'arc-org-key-456',
      userId: orgUser._id,
      label: 'Organizer Race Timing Key',
      role: 'organizer',
      maxRows: 100,
      creditsLimit: 500,
      creditsUsed: 8,
      status: 'active',
    },
    {
      keyValue: 'arc-runner-key-123',
      userId: demoRunner._id,
      label: 'Runner Standard Key',
      role: 'runner',
      maxRows: 20,
      creditsLimit: 100,
      creditsUsed: 3,
      status: 'active',
    },
  ]);

  const flagship2027 = await Event.create({
    slug: 'attock-marathon-2027',
    title: 'Attock Marathon 2027',
    subtitle: 'Run across the historic Indus & Kamra corridors at Pakistan’s most scenic community marathon.',
    series: 'attock-marathon',
    editionYear: 2027,
    isPast: false,
    isFlagship: true,
    date: new Date('2027-02-14T06:30:00+05:00'),
    location: 'Attock Stadium & Attock Khurd Bridge',
    distances: ['5 Km', '10 Km', '21.1 Km', '42.2 Km'],
    startingPricePKR: 2000,
    pricingTiers: [
      { label: 'Launch Offer', pricePKR: 1600, status: 'sold_out', description: 'First 200 bibs' },
      { label: 'Early Bird', pricePKR: 2000, status: 'open', description: 'Includes chip timing & medal' },
      { label: 'Standard', pricePKR: 2500, status: 'upcoming', description: 'Regular race entry' },
      { label: 'Last Chance', pricePKR: 3200, status: 'upcoming', description: 'Race week registration' },
    ],
    accessCodes: [
      { code: 'PHOTO40', discountPercent: 40, isActive: true },
      { code: 'ATTOCK20', discountPercent: 20, isActive: true },
    ],
    routeCoords: {
      lat: 33.7667,
      lng: 72.3609,
      waypoints: [
        [33.7667, 72.3609],
        [33.7785, 72.345],
        [33.7712, 72.2405],
        [33.7667, 72.3609],
      ],
    },
    participantsCount: 1420,
    elevationGainM: 215,
    cutOffHours: 6,
    coverImage: IMG.marathon,
    description:
      'Attock Marathon 2027 brings together runners from Attock, Kamra Cantt, Hazro, Hasan Abdal, and across Pakistan for a certified road & bridge race with electronic chip timing, hydration stations every 2.5km, and finisher medals.',
    faqs: [
      {
        question: 'Where do I collect my BIB and timing chip?',
        answer: 'BIB collection takes place on Saturday, Feb 13, 2027 at Attock Stadium Gate 2 from 10:00 AM to 6:00 PM.',
      },
      {
        question: 'Is there a cut-off time for the 42.2 Km Full Marathon?',
        answer: 'Yes, the official course cut-off is 6 hours with sweep buses available after 12:30 PM.',
      },
      {
        question: 'How does the PHOTO40 access code work?',
        answer: 'Runners who purchase race photo albums receive 40% off their next registration using code PHOTO40.',
      },
    ],
  });

  const kamraHalf = await Event.create({
    slug: 'kamra-half-marathon-2027',
    title: 'Kamra Cantt Half Marathon 2027',
    subtitle: 'Fast, flat tree-lined loop through Kamra Cantt avenues.',
    series: 'road',
    editionYear: 2027,
    isPast: false,
    isFlagship: false,
    date: new Date('2027-04-11T06:00:00+05:00'),
    location: 'Kamra Cantt Central Park',
    distances: ['5 Km', '10 Km', '21.1 Km'],
    startingPricePKR: 1800,
    pricingTiers: [
      { label: 'Early Bird', pricePKR: 1800, status: 'open', description: 'Flat PB course' },
      { label: 'Standard', pricePKR: 2200, status: 'upcoming', description: 'Includes finisher medal' },
    ],
    accessCodes: [{ code: 'PHOTO40', discountPercent: 40, isActive: true }],
    routeCoords: { lat: 33.8615, lng: 72.4012, waypoints: [[33.8615, 72.4012], [33.87, 72.412]] },
    participantsCount: 640,
    elevationGainM: 65,
    cutOffHours: 3.5,
    coverImage: IMG.pack,
    description: 'Ideal for setting a 10K or 21.1K personal best on wide, shaded Kamra Cantt roads.',
  });

  const past2026 = await Event.create({
    slug: 'attock-marathon-2026',
    title: 'Attock Marathon 2026',
    subtitle: '2,100+ finishers across Attock Khurd & Indus Bridge.',
    series: 'attock-marathon',
    editionYear: 2026,
    isPast: true,
    date: new Date('2026-02-15T06:30:00+05:00'),
    location: 'Attock Stadium & Attock Khurd Bridge',
    distances: ['5 Km', '10 Km', '21.1 Km', '42.2 Km'],
    startingPricePKR: 2000,
    participantsCount: 2140,
    elevationGainM: 210,
    coverImage: IMG.finish,
    description: 'Historic 2026 edition featuring record female participation from Hazro and Kamra.',
  });

  const past2025 = await Event.create({
    slug: 'attock-marathon-2025',
    title: 'Attock Marathon 2025',
    subtitle: 'Record-breaking dawn run across the Indus.',
    series: 'attock-marathon',
    editionYear: 2025,
    isPast: true,
    date: new Date('2025-02-16T06:30:00+05:00'),
    location: 'Attock Stadium',
    distances: ['5 Km', '10 Km', '21.1 Km', '42.2 Km'],
    startingPricePKR: 1800,
    participantsCount: 1890,
    coverImage: IMG.bridge,
    description: '2025 flagship edition.',
  });

  // Earlier marathon editions (2024–2020)
  await Event.insertMany(
    [2024, 2023, 2022, 2021, 2020].map((yr) => ({
      slug: `attock-marathon-${yr}`,
      title: `Attock Marathon ${yr}`,
      subtitle: `Official ${yr} edition of Attock’s flagship community marathon.`,
      series: 'attock-marathon',
      editionYear: yr,
      isPast: true,
      date: new Date(`${yr}-02-15T06:30:00+05:00`),
      location: 'Attock Stadium',
      distances: ['5 Km', '10 Km', '21.1 Km'],
      startingPricePKR: 1500,
      participantsCount: 900 + (yr - 2020) * 180,
      coverImage: IMG.marathon,
    }))
  );

  // Full Podium + Results rows for past2026 and past2025
  const seedResultsForEvent = async (evId, prefix) => {
    const rows = [
      // 10 Km Male
      { bib: `${prefix}101`, runnerName: 'Saad Mehmood', gender: 'Male', category: '10 Km', position: 1, chipTime: '00:34:12', gap: '+0:00', finishTime: '07:04:12' },
      { bib: `${prefix}102`, runnerName: 'Bilal Khan', gender: 'Male', category: '10 Km', position: 2, chipTime: '00:35:08', gap: '+0:56', finishTime: '07:05:08' },
      { bib: `${prefix}103`, runnerName: 'Usman Farooq', gender: 'Male', category: '10 Km', position: 3, chipTime: '00:36:40', gap: '+2:28', finishTime: '07:06:40' },
      { bib: `${prefix}104`, runnerName: 'Sohail Ahmed', gender: 'Male', category: '10 Km', position: 4, chipTime: '00:38:15', gap: '+4:03', finishTime: '07:08:15' },
      { bib: `${prefix}105`, runnerName: 'Hamza Tariq', gender: 'Male', category: '10 Km', position: 5, chipTime: '00:39:50', gap: '+5:38', finishTime: '07:09:50' },
      // 10 Km Female
      { bib: `${prefix}201`, runnerName: 'Ayesha Siddiqui', gender: 'Female', category: '10 Km', position: 1, chipTime: '00:39:05', gap: '+0:00', finishTime: '07:09:05' },
      { bib: `${prefix}202`, runnerName: 'Zainab Malik', gender: 'Female', category: '10 Km', position: 2, chipTime: '00:41:18', gap: '+2:13', finishTime: '07:11:18' },
      { bib: `${prefix}203`, runnerName: 'Fatima Noor', gender: 'Female', category: '10 Km', position: 3, chipTime: '00:42:44', gap: '+3:39', finishTime: '07:12:44' },
      // 5 Km
      { bib: `${prefix}301`, runnerName: 'Tariq Mahmood', gender: 'Male', category: '5 Km', position: 1, chipTime: '00:16:45', gap: '+0:00', finishTime: '06:46:45' },
      { bib: `${prefix}302`, runnerName: 'Hira Javed', gender: 'Female', category: '5 Km', position: 1, chipTime: '00:19:22', gap: '+0:00', finishTime: '06:49:22' },
      { bib: `${prefix}303`, runnerName: 'Amina Qureshi', gender: 'Female', category: '5 Km', position: 2, chipTime: '00:20:48', gap: '+1:26', finishTime: '06:50:48' },
      // 21.1 Km
      { bib: `${prefix}401`, runnerName: 'Kamran Ali', gender: 'Male', category: '21.1 Km', position: 1, chipTime: '01:14:30', gap: '+0:00', finishTime: '07:44:30' },
      { bib: `${prefix}402`, runnerName: 'Zainab Malik', gender: 'Female', category: '21.1 Km', position: 1, chipTime: '01:28:10', gap: '+0:00', finishTime: '07:58:10' },
      // 42.2 Km
      { bib: `${prefix}501`, runnerName: 'Saad Mehmood', gender: 'Male', category: '42.2 Km', position: 1, chipTime: '02:38:15', gap: '+0:00', finishTime: '09:08:15' },
      { bib: `${prefix}502`, runnerName: 'Nadia Hussain', gender: 'Female', category: '42.2 Km', position: 1, chipTime: '03:04:50', gap: '+0:00', finishTime: '09:34:50' },
    ];
    await Result.insertMany(
      rows.map((r) => ({
        ...r,
        eventId: evId,
        chipSeconds: timeToSeconds(r.chipTime),
        startTime: '06:30:00',
        status: 'Finished',
      }))
    );
  };

  await seedResultsForEvent(past2026._id, '26-');
  await seedResultsForEvent(past2025._id, '25-');

  // 5 Weekly Runs
  await WeeklyRun.insertMany([
    {
      slug: 'tuesday-attock-stadium-social',
      day: 'Tuesday',
      time: '6:15 AM',
      title: 'Attock Stadium Easy Social 5K',
      location: 'Attock',
      meetingPoint: 'Attock Stadium Main Gate',
      pace: '6:15 – 7:00 /km (All Paces)',
      distanceKm: 5,
      focusPoints: ['Aerobic Base', 'Beginner Friendly', 'Post-Run Chai'],
      routeCoords: { lat: 33.7667, lng: 72.3609 },
      coverImage: IMG.pack,
      pacerName: 'Sohail Ahmed',
    },
    {
      slug: 'wednesday-kamra-cantt-intervals',
      day: 'Wednesday',
      time: '6:00 AM',
      title: 'Kamra Cantt Park Tempo & Speed',
      location: 'Kamra Cantt',
      meetingPoint: 'Kamra Cantt Central Park Fountain',
      pace: '4:45 – 5:45 /km',
      distanceKm: 7.5,
      focusPoints: ['400m Track Intervals', 'Cadence Drills', 'Negative Splits'],
      routeCoords: { lat: 33.8615, lng: 72.4012 },
      coverImage: IMG.marathon,
      pacerName: 'Bilal Khan',
    },
    {
      slug: 'thursday-attock-khurd-bridge-hills',
      day: 'Thursday',
      time: '6:00 AM',
      title: 'Attock Khurd Bridge Hill Repeats',
      location: 'Attock Khurd',
      meetingPoint: 'Old Iron Bridge Viewpoint',
      pace: '5:30 – 6:30 /km',
      distanceKm: 8,
      focusPoints: ['Bridge Climb Power', 'Indus Sunrise', 'Form Check'],
      routeCoords: { lat: 33.7712, lng: 72.2405 },
      coverImage: IMG.bridge,
      pacerName: 'Fatima Noor',
    },
    {
      slug: 'saturday-ghazi-barotha-canal-long-run',
      day: 'Saturday',
      time: '5:45 AM',
      title: 'Ghazi Barotha Canal Long Run',
      location: 'Ghazi Barotha',
      meetingPoint: 'Ghazi Barotha Canal Rest House',
      pace: '5:45 – 6:45 /km',
      distanceKm: 16,
      focusPoints: ['Marathon Endurance', 'Hydration Strategy', 'Paced Bus Groups'],
      routeCoords: { lat: 33.8932, lng: 72.4975 },
      coverImage: IMG.finish,
      pacerName: 'Saad Mehmood',
    },
    {
      slug: 'sunday-hasan-abdal-hazro-recovery',
      day: 'Sunday',
      time: '7:00 AM',
      title: 'Hasan Abdal & Hazro Recovery Jog',
      location: 'Hasan Abdal',
      meetingPoint: 'Hasan Abdal Heritage Park',
      pace: '6:30 – 7:30 /km',
      distanceKm: 6,
      focusPoints: ['Active Recovery', 'Mobility Stretching', 'Community Breakfast'],
      routeCoords: { lat: 33.8195, lng: 72.689 },
      coverImage: IMG.trail,
      pacerName: 'Ayesha Siddiqui',
    },
  ]);

  // 2 Adventures
  await Adventure.insertMany([
    {
      slug: 'attock-khurd-indus-trail-hike',
      title: 'Attock Khurd Indus Ridge Trail',
      category: 'Attock Khurd Trails',
      status: 'active',
      date: new Date('2027-01-17T06:00:00+05:00'),
      location: 'Attock Khurd & Attock Fort Ridge',
      pricePKR: 3500,
      difficulty: 'Moderate',
      distanceKm: 14,
      elevationM: 460,
      description:
        'Guided trail run and ridge hike overlooking the confluence of the Indus and Kabul rivers.',
      itinerary: [
        { dayLabel: '06:00 AM', title: 'Meetup & Warmup', details: 'Check-in at Attock Khurd Bridge with tea.' },
        { dayLabel: '07:00 AM', title: 'Ridge Ascent', details: '7km single-track trail along the fort ridge.' },
        { dayLabel: '10:30 AM', title: 'Riverbank Breakfast', details: 'Traditional nashta & recovery stretch.' },
      ],
      packingList: ['Trail Running Shoes', '1.5L Hydration Pack', 'Windbreaker', 'Electrolyte Sachets', 'CNIC Copy'],
      included: ['Certified Trail Guides', 'First Aid & Sweep Team', 'Post-Trail Breakfast'],
      excluded: ['Personal Gear', 'Transport from Islamabad'],
      coverImage: IMG.trail,
    },
    {
      slug: 'ghazi-barotha-backpacking-weekend',
      title: 'Ghazi Barotha Backpacking & Canal Run',
      category: 'Backpacking Trips',
      status: 'past',
      date: new Date('2026-10-18T05:30:00+05:00'),
      location: 'Ghazi Barotha & Hazro',
      pricePKR: 6500,
      difficulty: 'Challenging',
      distanceKm: 24,
      elevationM: 320,
      description: 'Two-day endurance camp with dusk canal tempo and dawn ridge trek.',
      itinerary: [
        { dayLabel: 'Day 1', title: 'Canal 12K + Campfire', details: 'Evening shakeout and nutrition workshop.' },
        { dayLabel: 'Day 2', title: 'Dawn 12K Finale', details: 'Sunrise run and finisher badges.' },
      ],
      packingList: ['Sleeping Bag', 'Headlamp', '2 Pairs Running Socks', 'Powerbank'],
      included: ['Camp Tents', 'All Meals', 'Route Support Vehicle'],
      excluded: ['Personal Medication'],
      coverImage: IMG.bridge,
    },
  ]);

  // 8 BIB-tagged photos across 2 albums
  await PhotoAlbum.insertMany([
    {
      slug: 'attock-marathon-2026-photos',
      eventId: past2026._id,
      title: 'Attock Marathon 2026 — Official Finish & Bridge Shots',
      date: new Date('2026-02-15'),
      location: 'Attock Stadium & Indus Bridge',
      isFree: false,
      pricePKR: 350,
      rewardCode40Pct: 'PHOTO40',
      coverImage: IMG.finish,
      photos: [
        { url: IMG.finish, watermarkedUrl: IMG.finish, bibNumbers: ['26-101', 'ARC-1010'], hasBib: true, likesCount: 42 },
        { url: IMG.marathon, watermarkedUrl: IMG.marathon, bibNumbers: ['26-102', '26-104'], hasBib: true, likesCount: 31 },
        { url: IMG.bridge, watermarkedUrl: IMG.bridge, bibNumbers: ['26-201'], hasBib: true, likesCount: 55 },
        { url: IMG.pack, watermarkedUrl: IMG.pack, bibNumbers: ['26-301', '26-302'], hasBib: true, likesCount: 19 },
        { url: IMG.trail, watermarkedUrl: IMG.trail, bibNumbers: ['26-401'], hasBib: true, likesCount: 27 },
        { url: IMG.marathon, watermarkedUrl: IMG.marathon, bibNumbers: [], hasBib: false, likesCount: 14 },
      ],
    },
    {
      slug: 'kamra-dawn-5k-free-gallery',
      eventId: past2025._id,
      title: 'Kamra Dawn 5K — Community Free Gallery',
      date: new Date('2026-09-20'),
      location: 'Kamra Cantt Park',
      isFree: true,
      pricePKR: 0,
      rewardCode40Pct: 'PHOTO40',
      coverImage: IMG.pack,
      photos: [
        { url: IMG.pack, watermarkedUrl: IMG.pack, bibNumbers: ['25-101'], hasBib: true, likesCount: 24 },
        { url: IMG.finish, watermarkedUrl: IMG.finish, bibNumbers: ['25-201'], hasBib: true, likesCount: 36 },
        { url: IMG.bridge, watermarkedUrl: IMG.bridge, bibNumbers: [], hasBib: false, likesCount: 11 },
      ],
    },
  ]);

  // 6 Merch Items
  await Product.insertMany([
    {
      slug: 'arc-pro-race-singlet',
      name: 'ARC Pro Race Singlet',
      description:
        'Featherweight micro-mesh singlet engineered for Attock & Kamra race mornings. Anti-chafe seams and reflective ARC chest crest.',
      pricePKR: 2800,
      category: 'Apparel',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['ARC Orange', 'Midnight Black', 'Indus White'],
      stock: 42,
      imageUrl: IMG.jersey,
      isFeatured: true,
      salesCount: 128,
    },
    {
      slug: 'kamra-trail-windbreaker',
      name: 'Kamra Trail Windbreaker',
      description:
        'Water-repellent packable shell built for dawn runs along the Attock Khurd bridge and Ghazi Barotha canal.',
      pricePKR: 5400,
      category: 'Outerwear',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Midnight Black', 'Kamra Olive'],
      stock: 18,
      imageUrl: IMG.jacket,
      isFeatured: true,
      salesCount: 64,
    },
    {
      slug: 'attock-marathon-finisher-tee',
      name: 'Attock Marathon 2027 Training Tee',
      description:
        'Breathable Dri-Fit crew neck featuring topographic elevation lines of Attock Fort.',
      pricePKR: 2400,
      category: 'Apparel',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['ARC Orange', 'Slate Grey'],
      stock: 60,
      imageUrl: IMG.jersey,
      isFeatured: true,
      salesCount: 95,
    },
    {
      slug: 'arc-hydration-belt',
      name: 'ARC Bounce-Free Hydration Belt',
      description:
        'Dual-zipper runner belt fits 6.7-inch phones, gels, and keys without bounce during 21.1K tempo efforts.',
      pricePKR: 1950,
      category: 'Gear',
      sizes: ['One Size'],
      colors: ['Midnight Black', 'ARC Orange'],
      stock: 35,
      imageUrl: IMG.belt,
      isFeatured: false,
      salesCount: 73,
    },
    {
      slug: 'indus-bridge-running-cap',
      name: 'Indus Bridge 5-Panel Cap',
      description: 'Laser-perforated running cap with moisture-wicking sweatband.',
      pricePKR: 1650,
      category: 'Accessories',
      sizes: ['One Size'],
      colors: ['Sand', 'Midnight Black', 'ARC Orange'],
      stock: 50,
      imageUrl: IMG.cap,
      isFeatured: false,
      salesCount: 82,
    },
    {
      slug: 'arc-compression-socks',
      name: 'ARC Marathon Compression Socks',
      description: 'Graduated arch & calf support for long Saturday runs at Ghazi Barotha.',
      pricePKR: 1200,
      category: 'Accessories',
      sizes: ['M', 'L'],
      colors: ['ARC Orange', 'White'],
      stock: 75,
      imageUrl: IMG.belt,
      isFeatured: false,
      salesCount: 110,
    },
  ]);

  // 4 Blog & Announcement Posts
  await BlogPost.insertMany([
    {
      slug: 'attock-marathon-2027-registration-open',
      title: 'Attock Marathon 2027 Early Bird Registration Now Open!',
      excerpt: 'Secure your spot for 5K, 10K, 21.1K, or 42.2K before Early Bird tiers close.',
      content:
        'We are thrilled to open Early Bird entries for Attock Marathon 2027! This year features an upgraded chip-timing mat at Attock Stadium, 8 hydration stations across Attock Khurd Bridge, and our 40% Photo Buyer Reward program (use code PHOTO40).',
      category: 'Announcement',
      authorName: 'Hamza Tariq',
      isPinned: true,
      aiSummary:
        'Early Bird registration for Attock Marathon 2027 is live across 4 distances with chip timing and PHOTO40 40% rewards.',
      coverImage: IMG.marathon,
    },
    {
      slug: 'how-to-pace-attock-khurd-bridge',
      title: 'Pacing Guide: Conquering the Attock Khurd Bridge Climb',
      excerpt: 'How to manage effort on the iconic Indus crossing without burning out early.',
      content:
        'The Attock Khurd Bridge climb hits right around kilometer 6.5 on the 10K and half-marathon loop. Keep your cadence quick, shorten your stride by 10%, and save your kick for the flat return into Attock Stadium.',
      category: 'Training',
      authorName: 'Bilal Khan',
      isPinned: false,
      aiSummary:
        'Shorten stride and maintain high cadence at km 6.5 on Attock Khurd Bridge to finish strong at Attock Stadium.',
      coverImage: IMG.bridge,
    },
    {
      slug: 'kamra-dawn-run-club-record',
      title: '140 Runners Show Up for Kamra Cantt Park Wednesday Tempo',
      excerpt: 'Our biggest mid-week turnout yet across all 5 pace buses.',
      content:
        'From first-time 5K walkers to sub-35 10K racers, Wednesday morning at Kamra Cantt Park proved why Attock Run Club is growing every week. Join us next Wednesday at 6:00 AM!',
      category: 'Community',
      authorName: 'Zainab Malik',
      isPinned: false,
      aiSummary:
        '140 runners joined Wednesday Tempo at Kamra Cantt Park across 5 pace groups.',
      coverImage: IMG.pack,
    },
    {
      slug: 'ghazi-barotha-hydration-checklist',
      title: 'Saturday 16K at Ghazi Barotha: Hydration & Fueling Checklist',
      excerpt: 'What to pack for long canal runs as temperatures rise.',
      content:
        'Always carry 500ml of electrolyte water, start sipping every 20 minutes from kilometer 4, and wear a breathable cap.',
      category: 'Training',
      authorName: 'Saad Mehmood',
      isPinned: false,
      aiSummary:
        'Carry 500ml electrolytes, sip every 20 minutes after km 4, and wear sun protection on Ghazi Barotha long runs.',
      coverImage: IMG.finish,
    },
  ]);

  // 1 sample registration order for demo runner
  await RegistrationOrder.create({
    userId: demoRunner._id,
    eventId: flagship2027._id,
    tickets: [
      {
        bibNumber: 'ARC-2027',
        category: '10 Km',
        pricePKR: 2000,
        runnerName: 'Sohail Ahmed',
        fatherName: 'Tariq Ahmed',
        email: 'runner@attockrunclub.pk',
        phonePK: '03001234567',
        whatsappOptIn: { announcements: true, raceUpdates: true },
        city: 'Attock',
        nationality: 'Pakistani',
        cnic: '37101-1234567-1',
        age: 22,
        gender: 'Male',
        emergencyContact: '03007654321',
        buyShirt: true,
        shirtSize: 'M',
      },
    ],
    deliveryMethod: 'pickup',
    shippingCostPKR: 0,
    totalPKR: 3500,
    disclaimerAcceptedAt: new Date(),
    rewardCode40Pct: 'PHOTO40-ARC1',
    status: 'confirmed',
  });

  return {
    usersCount: 3 + sampleRunners.length,
    eventsCount: 9,
    weeklyRunsCount: 5,
    productsCount: 6,
  };
}

if (require.main === module) {
  connectDB()
    .then(() => seedDatabase())
    .then((summary) => {
      console.log('[SEED] Attock Run Club seeded successfully:', summary);
      return mongoose.disconnect();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[SEED] Failed:', err);
      process.exit(1);
    });
}

module.exports = seedDatabase;
