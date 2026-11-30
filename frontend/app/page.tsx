import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Baby,
  Bone,
  Brain,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  UserRoundSearch,
} from "lucide-react";
import HeroVisual from "./components/HeroVisual";

const stats = [
  { value: "15+", label: "Years of care" },
  { value: "40+", label: "Specialist doctors" },
  { value: "12k", label: "Patients treated" },
  { value: "4.9", label: "Average rating" },
];

const services = [
  { icon: HeartPulse, title: "Cardiology", desc: "Heart check-ups, ECG and long-term care plans." },
  { icon: Baby, title: "Pediatrics", desc: "Gentle care for infants, children and teens." },
  { icon: Brain, title: "Neurology", desc: "Brain, spine and nerve diagnosis and treatment." },
  { icon: Bone, title: "Orthopedics", desc: "Joint, bone and sports-injury recovery." },
  { icon: Sparkles, title: "Dermatology", desc: "Skin, hair and nail treatment." },
];

const steps = [
  { icon: UserRoundSearch, title: "Choose a specialist", desc: "Browse doctors by specialty and experience." },
  { icon: CalendarCheck, title: "Request a time", desc: "Pick a date that suits you — we confirm by phone." },
  { icon: ClipboardList, title: "Get care & records", desc: "Reports and prescriptions stay in your file." },
];

const testimonials = [
  { quote: "Modern facilities and almost no waiting time. I'd recommend CarePulse to anyone.", name: "Michael Chang", role: "General medicine" },
  { quote: "The pediatric team made my daughter feel completely at ease from the first minute.", name: "Emily Davis", role: "Parent" },
];

const initials = (name: string) => name.split(" ").map((n) => n[0]).join("");

export default function Home() {
  return (
    <div className="overflow-x-clip">
      {/* ───────── Hero ───────── */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-x-0 -top-24 -z-10 h-[44rem] bg-[radial-gradient(50rem_28rem_at_75%_20%,theme(colors.brand.100),transparent_70%),radial-gradient(36rem_22rem_at_5%_0%,theme(colors.lime.200/0.6),transparent_70%)]" />
        <div className="container-page grid grid-cols-1 items-center gap-16 pb-20 pt-12 md:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-soft ring-1 ring-slate-900/5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
              </span>
              Accepting new patients this week
            </span>

            <h1 className="mt-7 text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-[3.6rem] xl:text-[4.1rem]">
              Healthcare that works <span className="accent text-[1.1em] leading-none sm:whitespace-nowrap">around you.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">
              See the right specialist without the waiting-room runaround. Request a visit in a minute — we&apos;ll
              call to confirm a time that fits your day.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/appointments" className="btn-primary rounded-full py-3.5 pl-6 pr-5 text-base">
                Book an appointment <ArrowRight size={18} />
              </Link>
              <Link href="/doctors" className="btn rounded-full px-6 py-3.5 text-base text-ink hover:bg-slate-900/5">
                Meet our doctors
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-4">
              <div className="flex -space-x-2.5">
                {["SJ", "MC", "ED", "RA"].map((n, i) => (
                  <span
                    key={n}
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ring-[3px] ring-[#f6f8f7] ${
                      ["bg-brand-100 text-brand-800", "bg-sky-100 text-sky-800", "bg-amber-100 text-amber-800", "bg-rose-100 text-rose-800"][i]
                    }`}
                  >
                    {n}
                  </span>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                  ))}
                  <span className="ml-1.5 text-sm font-semibold text-ink">4.9</span>
                </div>
                <p className="text-sm text-slate-500">from 2,000+ patient reviews</p>
              </div>
            </div>
          </div>

          <HeroVisual />
        </div>
      </section>

      {/* ───────── Stats band ───────── */}
      <section className="container-page">
        <dl className="grid grid-cols-2 divide-slate-200 rounded-3xl bg-white shadow-soft ring-1 ring-slate-900/5 md:grid-cols-4 md:divide-x">
          {stats.map(({ value, label }) => (
            <div key={label} className="px-6 py-7 text-center">
              <dt className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{value}</dt>
              <dd className="mt-1 text-sm text-slate-500">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ───────── Services (bento) ───────── */}
      <section id="services" className="scroll-mt-24 py-24">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Our services</p>
              <h2 className="section-title mt-3">
                Specialist care, <span className="accent">all in one place</span>
              </h2>
            </div>
            <p className="max-w-sm text-ink-soft">From routine check-ups to ongoing treatment, our departments work together on your care.</p>
          </div>

          <div className="mt-12 grid auto-rows-[minmax(11rem,auto)] gap-4 md:grid-cols-4">
            {/* Feature tile */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-ink p-8 text-white md:col-span-2 md:row-span-2">
              <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-brand-300 ring-1 ring-white/10">
                <Stethoscope size={26} />
              </span>
              <div className="relative mt-16">
                <h3 className="text-3xl font-bold text-white">General &amp; family medicine</h3>
                <p className="mt-3 max-w-sm text-slate-300">
                  Your first stop for everyday health concerns, annual check-ups and referrals — for the whole family.
                </p>
                <Link href="/appointments" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 hover:text-brand-200">
                  Book a check-up <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>

            {services.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={title}
                className={`group flex flex-col justify-between rounded-[2rem] p-6 ring-1 transition hover:-translate-y-0.5 hover:shadow-lift ${
                  i === 0 ? "bg-lime-200 ring-lime-300/60" : "bg-white ring-slate-900/5"
                } ${i === 4 ? "md:col-span-2" : ""}`}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${i === 0 ? "bg-ink text-lime-300" : "bg-brand-50 text-brand-600"}`}>
                  <Icon size={20} />
                </span>
                <div className="mt-8">
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className={`mt-1 text-sm ${i === 0 ? "text-ink-soft" : "text-slate-500"}`}>{desc}</p>
                </div>
              </div>
            ))}

            {/* Help tile fills the last row */}
            <div className="flex flex-col justify-between gap-6 rounded-[2rem] bg-gradient-to-br from-brand-500 to-brand-700 p-6 text-white sm:flex-row sm:items-end md:col-span-2">
              <div>
                <h3 className="text-xl font-semibold text-white">Not sure who to see?</h3>
                <p className="mt-1 max-w-xs text-sm text-brand-50">Tell us your symptoms and we&apos;ll match you with the right specialist.</p>
              </div>
              <a href="tel:+18001234567" className="btn shrink-0 rounded-full bg-white px-5 text-brand-800 hover:bg-brand-50">
                <Phone size={16} /> Call the clinic
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section className="bg-white py-24">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">How it works</p>
            <h2 className="section-title mt-3">
              From request to <span className="accent">recovery</span>
            </h2>
          </div>
          <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-6">
            <div className="absolute left-[16%] right-[16%] top-7 hidden border-t-2 border-dashed border-slate-200 md:block" />
            {steps.map(({ icon: Icon, title, desc }, i) => (
              <li key={title} className="relative text-center">
                <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-white shadow-lift">
                  <Icon size={24} />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-lime-300 text-[11px] font-bold text-ink ring-4 ring-white">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-6 text-lg font-semibold">{title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-slate-500">{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Why us ───────── */}
      <section id="about" className="scroll-mt-24 py-24">
        <div className="container-page grid items-center gap-14 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Why CarePulse</p>
            <h2 className="section-title mt-3">
              Fifteen years of <span className="accent">patient-first</span> medicine
            </h2>
            <p className="mt-5 max-w-lg leading-relaxed text-ink-soft">
              We pair experienced doctors with simple digital records, so you spend less time on paperwork and more
              time getting better.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "Emergency assistance and teleconsultation, 24/7",
                "Certified, experienced doctors in every department",
                "Digital records and prescriptions in one secure file",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-ink">
                  <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-brand-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 flex items-end justify-between rounded-[2rem] bg-gradient-to-br from-brand-500 to-brand-700 p-8 text-white">
              <div>
                <p className="text-5xl font-extrabold tracking-tight">98%</p>
                <p className="mt-2 text-brand-50">of patients would recommend us</p>
              </div>
              <HeartPulse size={56} className="text-white/25" />
            </div>
            <div className="rounded-[2rem] bg-white p-6 ring-1 ring-slate-900/5">
              <Clock size={22} className="text-brand-600" />
              <p className="mt-6 text-3xl font-extrabold text-ink">&lt; 3 h</p>
              <p className="mt-1 text-sm text-slate-500">average time to confirm a request</p>
            </div>
            <div className="rounded-[2rem] bg-ink p-6 text-white">
              <ShieldCheck size={22} className="text-lime-300" />
              <p className="mt-6 text-3xl font-extrabold">Private</p>
              <p className="mt-1 text-sm text-slate-400">records seen by your care team only</p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Testimonials ───────── */}
      <section className="bg-white py-24">
        <div className="container-page grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <figure className="flex flex-col justify-between rounded-[2rem] bg-[#f6f8f7] p-8 sm:p-10">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={18} className="fill-amber-400 text-amber-400" />
              ))}
            </div>
            <blockquote className="mt-6 font-serif text-3xl leading-snug text-ink sm:text-4xl">
              “Booking was effortless, and the doctor genuinely listened to every concern I had.”
            </blockquote>
            <figcaption className="mt-8 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">SJ</span>
              <div>
                <p className="font-semibold text-ink">Sarah Jenkins</p>
                <p className="text-sm text-slate-500">Cardiology patient</p>
              </div>
            </figcaption>
          </figure>

          <div className="grid gap-6">
            {testimonials.map((t) => (
              <figure key={t.name} className="rounded-[2rem] p-7 ring-1 ring-slate-900/5">
                <blockquote className="leading-relaxed text-ink">“{t.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-ink-soft">{initials(t.name)}</span>
                  <p className="text-sm">
                    <span className="font-semibold text-ink">{t.name}</span> <span className="text-slate-500">· {t.role}</span>
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CTA + Contact ───────── */}
      <section id="contact" className="scroll-mt-24 py-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-ink px-6 py-16 text-center sm:px-12">
            <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-lime-300/20 blur-3xl" />
            <div className="relative">
              <h2 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
                Ready to feel <span className="font-serif font-normal italic text-lime-300">better?</span>
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-slate-300">Send a request in a minute. We&apos;ll call you to confirm your appointment.</p>
              <Link href="/appointments" className="btn mt-9 rounded-full bg-lime-300 py-3.5 pl-6 pr-5 text-base text-ink hover:bg-lime-200">
                Book an appointment <ArrowRight size={18} />
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { icon: MapPin, title: "Visit us", lines: ["123 Health Ave, Suite 400", "Medical City, NY 10001"] },
              { icon: Phone, title: "Call us", lines: ["+1 (800) 123-4567", "Mon–Sat, 8am – 8pm"] },
              { icon: Mail, title: "Email us", lines: ["contact@carepulse.com", "support@carepulse.com"] },
            ].map(({ icon: Icon, title, lines }) => (
              <div key={title} className="flex items-start gap-4 rounded-[1.75rem] bg-white p-6 ring-1 ring-slate-900/5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon size={20} />
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  {lines.map((l) => (
                    <p key={l} className="mt-1 text-sm text-slate-500">{l}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
