/**
 * Adds 18 sample booking requests (as if sent from the website's booking form),
 * spread over the last 8 weeks, so the Booking requests screen and its charts have data.
 *
 * - Made-up names, clearly fake phone numbers (0300-0000-2xx).
 * - Older requests are mostly contacted or closed; recent ones are mostly new.
 * - Some ask for a specific doctor (matched by specialty), others for "any doctor".
 * - Safe to run more than once: if the sample requests already exist, it does nothing.
 *
 * From the backend folder:
 *   npm run seed:requests
 */
require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const DAY = 24 * 60 * 60 * 1000;

// [name, department, preferred specialty or null, days ago sent, notes]
const requests = [
  ['Usman Ghani', 'Cardiology', 'Cardiologist', 52, 'Occasional chest tightness when walking fast.'],
  ['Saima Riaz', 'Dermatology', null, 49, 'Dry, itchy skin on hands for a month.'],
  ['Waqas Anjum', 'General Medicine', null, 45, 'Need a general check-up for a job requirement.'],
  ['Nimra Kanwal', 'Pediatrics', 'Pediatrician', 41, 'My son (4) has had a cough for two weeks.'],
  ['Adeel Sarwar', 'Orthopedics', 'Orthopedic', 38, 'Shoulder pain after lifting at the gym.'],
  ['Huma Bashir', 'Cardiology', null, 34, 'Blood pressure readings around 150/95 at home.'],
  ['Farhan Aziz', 'Neurology', 'Neurologist', 30, 'Frequent headaches and dizziness.'],
  ['Komal Shafiq', 'General Medicine', null, 27, ''],
  ['Junaid Akram', 'Cardiology', 'Cardiologist', 23, 'Follow-up after ECG at another clinic.'],
  ['Sana Tariq', 'Pediatrics', null, 20, 'Vaccination for my 1-year-old daughter.'],
  ['Rizwan Haider', 'Dermatology', 'Dermatologist', 16, 'Acne scars, want to discuss treatment.'],
  ['Amna Yousaf', 'Neurology', null, 13, 'Numbness in fingers in the morning.'],
  ['Shahzad Iqbal', 'General Medicine', 'General Physician', 10, 'Diabetes sugar check and medicine review.'],
  ['Mehwish Ali', 'Cardiology', null, 7, ''],
  ['Talha Nasir', 'Orthopedics', null, 5, 'Ankle sprain from cricket, still swollen.'],
  ['Areeba Khalid', 'Pediatrics', 'Pediatrician', 3, 'Fever and ear pain in my 6-year-old.'],
  ['Zeeshan Raza', 'General Medicine', null, 1, 'Persistent cold and sore throat.'],
  ['Laiba Farooq', 'Dermatology', null, 0, 'Hair fall for the past three months.'],
];

/** Older requests have usually been handled; recent ones are still waiting. */
function statusFor(daysAgo, i) {
  if (daysAgo <= 6) return i % 4 === 0 ? 'CONTACTED' : 'NEW';
  if (daysAgo <= 21) return i % 3 === 0 ? 'NEW' : 'CONTACTED';
  return i % 3 === 0 ? 'CONTACTED' : 'CLOSED';
}

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    if (await prisma.appointmentRequest.findFirst({ where: { phone: '0300-0000-201' } })) {
      console.log('Sample booking requests already exist — nothing to do.');
      return;
    }

    const doctors = await prisma.doctor.findMany({ select: { id: true, specialty: true }, orderBy: { id: 'asc' } });
    const now = Date.now();
    const counts = { NEW: 0, CONTACTED: 0, CLOSED: 0 };

    for (let i = 0; i < requests.length; i++) {
      const [fullName, department, specialty, daysAgo, notes] = requests[i];
      const sentAt = new Date(now - daysAgo * DAY - ((i * 37) % 9) * 3600 * 1000);
      const preferred = new Date(sentAt.getTime() + (3 + (i % 6)) * DAY);
      preferred.setUTCHours(0, 0, 0, 0);
      const doctor = specialty ? doctors.find((d) => d.specialty === specialty) : null;
      const status = statusFor(daysAgo, i);
      counts[status]++;

      await prisma.appointmentRequest.create({
        data: {
          fullName,
          phone: `0300-0000-${201 + i}`,
          department,
          doctorId: doctor?.id ?? null,
          preferredDate: preferred,
          notes: notes || null,
          status,
          createdAt: sentAt,
        },
      });
    }

    console.log(
      `Added ${requests.length} booking requests (${counts.NEW} new, ${counts.CONTACTED} contacted, ${counts.CLOSED} closed).`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
