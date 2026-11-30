/**
 * Adds a starter list of 15 doctors to the database.
 * Safe to run more than once: doctors whose name already exists are skipped.
 *
 * Usage (from the backend folder):
 *   npm run seed:doctors
 */
require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const doctors = [
  { name: 'Dr. Ayesha Khan', specialty: 'Cardiologist', education: 'MBBS, FCPS (Cardiology)', experience: 12, dateJoined: '2016-03-14',
    bio: 'Focuses on preventive heart care, hypertension and post-surgery recovery plans.' },
  { name: 'Dr. Imran Siddiqui', specialty: 'Cardiologist', education: 'MBBS, MRCP (UK)', experience: 18, dateJoined: '2012-09-01',
    bio: 'Interventional cardiologist with a special interest in heart rhythm disorders.' },
  { name: 'Dr. Sana Malik', specialty: 'Pediatrician', education: 'MBBS, DCH, FCPS (Paeds)', experience: 9, dateJoined: '2018-01-22',
    bio: 'Gentle, family-centred care for newborns, children and teenagers, including vaccinations.' },
  { name: 'Dr. Bilal Ahmed', specialty: 'Pediatrician', education: 'MBBS, MCPS (Paeds)', experience: 6, dateJoined: '2020-06-10',
    bio: 'Childhood asthma, allergies and growth monitoring.' },
  { name: 'Dr. Hira Qureshi', specialty: 'Neurologist', education: 'MBBS, FCPS (Neurology)', experience: 11, dateJoined: '2017-04-03',
    bio: 'Treats migraine, epilepsy and nerve pain with a focus on long-term management.' },
  { name: 'Dr. Usman Tariq', specialty: 'Orthopedic', education: 'MBBS, MS (Orthopaedics)', experience: 14, dateJoined: '2014-11-17',
    bio: 'Sports injuries, joint replacement and fracture care, with guided physiotherapy.' },
  { name: 'Dr. Mariam Javed', specialty: 'Dermatologist', education: 'MBBS, FCPS (Dermatology)', experience: 8, dateJoined: '2019-02-25',
    bio: 'Acne, eczema, hair loss and skin allergy treatment for all ages.' },
  { name: 'Dr. Faisal Rehman', specialty: 'General Physician', education: 'MBBS, FCPS (Medicine)', experience: 20, dateJoined: '2010-08-09',
    bio: 'Everyday health concerns, diabetes and blood pressure checks, and annual check-ups.' },
  { name: 'Dr. Nadia Hussain', specialty: 'Gynecologist', education: 'MBBS, FCPS (Obs & Gynae)', experience: 15, dateJoined: '2013-05-20',
    bio: "Pregnancy care, women's health and family planning in a supportive setting." },
  { name: 'Dr. Kamran Shah', specialty: 'ENT Specialist', education: 'MBBS, FCPS (ENT)', experience: 10, dateJoined: '2016-10-12',
    bio: 'Ear, nose and throat conditions, including sinus problems and hearing tests.' },
  { name: 'Dr. Zainab Ali', specialty: 'Ophthalmologist', education: 'MBBS, FCPS (Ophthalmology)', experience: 7, dateJoined: '2019-09-02',
    bio: 'Eye examinations, cataract assessment and treatment of common eye infections.' },
  { name: 'Dr. Ahmed Raza', specialty: 'Psychiatrist', education: 'MBBS, FCPS (Psychiatry)', experience: 13, dateJoined: '2015-01-15',
    bio: 'Anxiety, depression and sleep problems, with therapy and medication support.' },
  { name: 'Dr. Fatima Noor', specialty: 'Endocrinologist', education: 'MBBS, MRCP, FCPS (Endo)', experience: 9, dateJoined: '2018-07-30',
    bio: 'Diabetes, thyroid and hormone disorders, with personalised care plans.' },
  { name: 'Dr. Hassan Iqbal', specialty: 'Pulmonologist', education: 'MBBS, FCPS (Pulmonology)', experience: 11, dateJoined: '2016-12-05',
    bio: 'Asthma, COPD and breathing problems, including lung function testing.' },
  { name: 'Dr. Amna Farooq', specialty: 'Gastroenterologist', education: 'MBBS, FCPS (Gastro)', experience: 8, dateJoined: '2019-04-18',
    bio: 'Digestive health, acidity, liver conditions and endoscopy referrals.' },
];

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  let added = 0;
  let skipped = 0;
  try {
    for (const d of doctors) {
      const exists = await prisma.doctor.findFirst({ where: { name: d.name }, select: { id: true } });
      if (exists) {
        skipped++;
        continue;
      }
      await prisma.doctor.create({ data: { ...d, dateJoined: new Date(d.dateJoined) } });
      added++;
    }
    const total = await prisma.doctor.count();
    console.log(`Doctors added: ${added}, already there: ${skipped}, total doctors now: ${total}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
