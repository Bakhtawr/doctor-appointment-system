/**
 * Adds 20 sample patients (with complete records) and ~30 appointments with the
 * existing doctors, so the dashboard, lists and charts have something to show.
 *
 * - Patient details live in ./sample-patients.js. Every name, number and ID is made up.
 * - Appointments: about 12 in the past 14 days and 18 in the next 14 days,
 *   30-minute slots between 09:00 and 17:00, Monday–Saturday, never double-booked.
 * - Safe to run more than once: if the sample patients already exist, their details
 *   are refreshed and no extra appointments are added.
 *
 * Run `npm run seed:doctors` first, then (from the backend folder):
 *   npm run seed:appointments
 */
require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { samplePatients } = require('./sample-patients');

const DAY = 24 * 60 * 60 * 1000;

// Small deterministic random generator, so every run produces the same data.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

/** Sets each sample patient's "appointment date" to their next active visit. */
async function syncNextAppointment(prisma, patientIds) {
  const now = new Date();
  for (const id of patientIds) {
    const next = await prisma.appointment.findFirst({
      where: { patientId: id, status: { not: 'CANCELLED' }, date: { gte: now } },
      orderBy: { date: 'asc' },
      select: { date: true },
    });
    await prisma.patient.update({ where: { id }, data: { appointmentDate: next?.date ?? null } });
  }
}

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    const doctors = await prisma.doctor.findMany({ select: { id: true }, orderBy: { id: 'asc' } });
    if (doctors.length === 0) {
      console.log('No doctors found. Run `npm run seed:doctors` first.');
      return;
    }

    const now = Date.now();
    const people = samplePatients(now);

    // ── Already seeded? Then just refresh the details. ──
    const existing = await prisma.patient.findMany({
      where: { mobileNumber: { in: people.map((p) => p.mobileNumber) } },
      select: { id: true, mobileNumber: true },
    });
    if (existing.length > 0) {
      const ids = [];
      for (const p of people) {
        const row = existing.find((e) => e.mobileNumber === p.mobileNumber);
        if (!row) continue;
        await prisma.patient.update({ where: { id: row.id }, data: p.details });
        ids.push(row.id);
      }
      await syncNextAppointment(prisma, ids);
      console.log(`Sample patients already exist — refreshed full details for ${ids.length} patients. No appointments added.`);
      return;
    }

    // ── Patients ──
    const created = [];
    for (const p of people) {
      const dob = new Date(now - p.details.age * 365.25 * DAY - Math.floor(rand() * 300) * DAY);
      dob.setUTCHours(0, 0, 0, 0);
      const registered = new Date(now - Math.floor(rand() * 56) * DAY - Math.floor(rand() * 8) * 3600 * 1000);
      const row = await prisma.patient.create({
        data: {
          ...p.details,
          mobileNumber: p.mobileNumber,
          dateOfBirth: dob,
          consentDate: registered,
          createdAt: registered,
          medicalReports: [],
          prescription: [],
          labReports: [],
        },
        select: { id: true },
      });
      created.push(row.id);
    }

    // ── Appointments ──
    const taken = new Set(); // `${doctorId}|${timestamp}`
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    function slot(dayOffset) {
      for (let tries = 0; tries < 50; tries++) {
        if (new Date(today.getTime() + dayOffset * DAY).getDay() === 0) dayOffset += 1; // no Sunday visits
        const d = new Date(today.getTime() + dayOffset * DAY);
        d.setHours(9, 0, 0, 0);
        const when = new Date(d.getTime() + Math.floor(rand() * 16) * 30 * 60 * 1000); // 09:00–16:30
        const doctorId = pick(doctors).id;
        const key = `${doctorId}|${when.getTime()}`;
        if (!taken.has(key)) {
          taken.add(key);
          return { when, doctorId };
        }
      }
      return null;
    }

    const rows = [];
    for (let i = 0; i < 12; i++) {
      const s = slot(-1 - Math.floor(rand() * 14));
      if (s) rows.push({ ...s, status: rand() < 0.8 ? 'CONFIRMED' : 'CANCELLED' });
    }
    for (let i = 0; i < 18; i++) {
      const s = slot(Math.floor(rand() * 14) + (i < 3 ? 0 : 1));
      if (!s) continue;
      const r = rand();
      rows.push({ ...s, status: r < 0.5 ? 'CONFIRMED' : r < 0.88 ? 'PENDING' : 'CANCELLED' });
    }

    for (let i = 0; i < rows.length; i++) {
      await prisma.appointment.create({
        data: {
          date: rows[i].when,
          doctorId: rows[i].doctorId,
          patientId: created[i % created.length],
          status: rows[i].status,
        },
      });
    }
    await syncNextAppointment(prisma, created);

    const counts = rows.reduce((m, r) => ({ ...m, [r.status]: (m[r.status] ?? 0) + 1 }), {});
    console.log(
      `Added ${created.length} patients and ${rows.length} appointments ` +
        `(${counts.CONFIRMED ?? 0} confirmed, ${counts.PENDING ?? 0} pending, ${counts.CANCELLED ?? 0} cancelled).`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
