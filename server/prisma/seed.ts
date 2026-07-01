import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// MongoDB expects 24-character hex strings for @db.ObjectId fields
const MOCK_USERS = [
  { id: '60c72b2f9b1d8e001c8d7e01', email: 'asharma_coe23@thapar.edu', name: 'Arjun Sharma', year: '3rd Year', branch: 'Computer Engineering (COE)', karma: 12, streak: 3 },
  { id: '60c72b2f9b1d8e001c8d7e02', email: 'pmalhotra_ece22@thapar.edu', name: 'Priya Malhotra', year: '4th Year', branch: 'Electronics & Communication Engineering (ECE)', karma: 25, streak: 5 },
  { id: '60c72b2f9b1d8e001c8d7e03', email: 'rkapoor_cse22@thapar.edu', name: 'Rohan Kapoor', year: '4th Year', branch: 'Computer Science & Engineering (CSE)', karma: 8, streak: 2 },
  { id: '60c72b2f9b1d8e001c8d7e04', email: 'wellness@thapar.edu', name: 'TIET Wellness Cell', year: 'PG', branch: 'Biotechnology (BT)', karma: 99, streak: 10 },
  { id: '60c72b2f9b1d8e001c8d7e05', email: 'techfest@thapar.edu', name: 'Techfest Committee', year: 'PG', branch: 'Mechanical Engineering (ME)', karma: 150, streak: 12 },
  { id: '60c72b2f9b1d8e001c8d7e06', email: 'tcs_la23@thapar.edu', name: 'Thapar Cultural Society', year: '3rd Year', branch: 'Liberal Arts & Sciences', karma: 40, streak: 4 },
];

const MOCK_RESOURCES = [
  {
    id: '60c72b2f9b1d8e001c8d7f01',
    title: 'GATE 2025 Study Group — CSE & ECE',
    description: 'Starting a focused GATE prep group. Meeting every weekend at Library Reading Hall Room 3. All branches welcome. WhatsApp group shared on first meeting.',
    category: 'Study',
    authorId: '60c72b2f9b1d8e001c8d7e01',
    isAnonymous: false,
    location: 'Panjab Digital Library, Room 3',
    locationPin: 'library',
    expiryDate: '2026-08-30',
    contactInfo: 'arjun.tiet24@thapar.edu',
    createdAt: new Date('2026-06-30T10:00:00Z'),
  },
  {
    id: '60c72b2f9b1d8e001c8d7f02',
    title: 'Lost: HP Laptop Charger near C-Block',
    description: 'Lost a black HP 65W charger near C-Block lab on Monday evening. It has a small blue sticker on the brick. Please message if found — really need it for tomorrow\'s assignment!',
    category: 'Lost & Found',
    authorId: '60c72b2f9b1d8e001c8d7e03',
    isAnonymous: true,
    location: 'C-Block (EIED Dept)',
    locationPin: 'c-block',
    expiryDate: '2026-07-07',
    createdAt: new Date('2026-07-01T08:30:00Z'),
  },
  {
    id: '60c72b2f9b1d8e001c8d7f03',
    title: 'Free Counselling Session — Exam Stress',
    description: 'The TIET Student Wellness Cell is offering free 1-on-1 counselling for exam anxiety and burnout. Completely confidential. Sessions this week at Health Centre, Room 2. Book your slot now!',
    category: 'Mental Health',
    authorId: '60c72b2f9b1d8e001c8d7e04',
    isAnonymous: false,
    location: 'Health Centre, Room 2',
    locationPin: 'health-center',
    expiryDate: '2026-07-05',
    contactInfo: 'wellness@thapar.edu',
    createdAt: new Date('2026-06-30T09:00:00Z'),
  },
  {
    id: '60c72b2f9b1d8e001c8d7f04',
    title: 'Thapar Techfest 2026 — Registrations Open!',
    description: 'TIET\'s flagship annual tech fest is back! Participate in hackathons, robotics, coding challenges and more. Team size 2-4. Cash prizes worth ₹5 lakhs. Last date to register: July 15.',
    category: 'Events',
    authorId: '60c72b2f9b1d8e001c8d7e05',
    isAnonymous: false,
    location: 'Main Auditorium (C-Hall)',
    locationPin: 'auditorium',
    expiryDate: '2026-07-15',
    contactInfo: 'techfest@thapar.edu',
    createdAt: new Date('2026-06-29T14:00:00Z'),
  },
  {
    id: '60c72b2f9b1d8e001c8d7f05',
    title: 'Internship Referral — Infosys & Wipro (CSE/ECE)',
    description: 'I have referrals for Infosys and Wipro summer internships for CSE and ECE students. 3rd year preferred. Send your resume to my email with subject "Referral Request". First come first served.',
    category: 'Opportunities',
    authorId: '60c72b2f9b1d8e001c8d7e02',
    isAnonymous: false,
    expiryDate: '2026-07-10',
    contactInfo: 'priya.tiet22@thapar.edu',
    createdAt: new Date('2026-07-01T07:00:00Z'),
  },
  {
    id: '60c72b2f9b1d8e001c8d7f06',
    title: 'Found: Blue Water Bottle near Sports Complex',
    description: 'Found a blue Decathlon water bottle with "TU" initials near the cricket ground. Left it at the Sports Complex reception. Come with ID to collect.',
    category: 'Lost & Found',
    authorId: '60c72b2f9b1d8e001c8d7e01',
    isAnonymous: true,
    location: 'Sports Complex',
    locationPin: 'sports',
    expiryDate: '2026-07-08',
    createdAt: new Date('2026-07-01T06:00:00Z'),
  },
  {
    id: '60c72b2f9b1d8e001c8d7f07',
    title: 'Python & DSA Tutoring — ₹200/hr',
    description: 'Final year CSE student offering tutoring in Python, DSA and competitive programming. Helped 15+ juniors crack Leetcode Medium. Flexible timings. First session free to assess level.',
    category: 'Study',
    authorId: '60c72b2f9b1d8e001c8d7e03',
    isAnonymous: false,
    expiryDate: '2026-07-31',
    contactInfo: '+91 98765 43210',
    createdAt: new Date('2026-06-28T11:00:00Z'),
  },
  {
    id: '60c72b2f9b1d8e001c8d7f08',
    title: 'Cultural Club Auditions — Thapar Cultural Society',
    description: 'TCS is holding auditions for Dance, Music (vocal & instrumental), Drama and Stand-up Comedy. Open to all years and branches. No prior experience needed! Come show your talent.',
    category: 'Events',
    authorId: '60c72b2f9b1d8e001c8d7e06',
    isAnonymous: false,
    location: 'Main Auditorium (C-Hall)',
    locationPin: 'auditorium',
    expiryDate: '2026-07-06',
    createdAt: new Date('2026-06-30T16:00:00Z'),
  },
];

async function main() {
  console.log('Seeding MongoDB Database with TIET Mock Data...');

  // Delete all existing data
  await prisma.upvote.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  for (const user of MOCK_USERS) {
    await prisma.user.create({ data: user });
  }
  console.log(`Created ${MOCK_USERS.length} mock users.`);

  // Create Resources
  for (const res of MOCK_RESOURCES) {
    await prisma.resource.create({ data: res });
  }
  console.log(`Created ${MOCK_RESOURCES.length} mock resources.`);

  // Create some initial upvotes
  // Priya upvote Arjun's study group
  await prisma.upvote.create({
    data: { userId: '60c72b2f9b1d8e001c8d7e02', resourceId: '60c72b2f9b1d8e001c8d7f01' }
  });
  // TIET Wellness Cell upvote Priya's internship post
  await prisma.upvote.create({
    data: { userId: '60c72b2f9b1d8e001c8d7e04', resourceId: '60c72b2f9b1d8e001c8d7f05' }
  });
  // Arjun upvote wellness post
  await prisma.upvote.create({
    data: { userId: '60c72b2f9b1d8e001c8d7e01', resourceId: '60c72b2f9b1d8e001c8d7f03' }
  });

  console.log('MongoDB Database successfully seeded!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
