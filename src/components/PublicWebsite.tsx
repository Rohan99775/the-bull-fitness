'use client';

import { useEffect, useState, useCallback, FormEvent } from 'react';
import Link from 'next/link';
import { ToastContainer } from '@/components/ToastContainer';
import type { ToastItem } from '@/lib/types';

type ProgramKey = 'strength' | 'cardio' | 'women' | 'dance';
type CalcGoal = 'Fat Loss' | 'Muscle Gain' | 'Stamina & Yoga';
type ScheduleFilter = 'all' | 'morning' | 'evening' | 'women' | 'dance';

interface ProgramInfo {
  title: string;
  badge: string;
  img: string;
  fallback: string;
  alt: string;
  desc: string;
  bullets: string[];
  timing: string;
  goalOption: string;
}

const PROGRAMS_DATA: Record<ProgramKey, ProgramInfo> = {
  strength: {
    title: 'Strength & Hypertrophy',
    badge: 'Heavy Free Weights & Plate-Loaded Racks',
    img: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=80',
    fallback: 'https://placehold.co/800x600/131418/EF233C?text=Strength+Training',
    alt: 'Strength and Hypertrophy Training at The Bull Fitness Centre',
    desc: 'Build raw power and lean muscle mass with Olympic barbells, calibrated dumbbell racks up to 50kg, cable crossovers, and guided progressive overload programming.',
    bullets: [
      'Personalized Push/Pull/Legs & Bro-Split workout charts',
      'Live form supervision on squats, deadlifts & bench press',
      'Popular among student athletes & lifters',
    ],
    timing: '6:00–10:45 AM & 4:00–10:00 PM',
    goalOption: 'Muscle Gain',
  },
  cardio: {
    title: 'Cardio & Fat Loss',
    badge: 'High-Burn Treadmills, Spin Bikes & HIIT',
    img: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=1200&q=80',
    fallback: 'https://placehold.co/800x600/131418/EF233C?text=Cardio+Training',
    alt: 'Cardio and Fat Loss Training at The Bull Fitness Centre',
    desc: 'Accelerate fat loss and boost cardiovascular endurance with commercial treadmills, elliptical trainers, battle ropes, and trainer-led metabolic circuits.',
    bullets: [
      'Structured 12-week inch-loss & stamina conditioning tracks',
      'Weekly body weight & waist progress tracking',
      'Practical Sehore home-food calorie deficit guidance',
    ],
    timing: '6:00–10:45 AM & 4:00–10:00 PM',
    goalOption: 'Fat Loss',
  },
  women: {
    title: "Women's Gym Batch",
    badge: 'Dedicated Comfort Hours & Supportive Coaching',
    img: 'https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=1200&q=80',
    fallback: 'https://placehold.co/800x600/131418/EF233C?text=Womens+Batch',
    alt: "Women's Gym Batch at The Bull Fitness Centre",
    desc: 'A welcoming, focused fitness space designed for women in Chanakyapuri and students looking for toning, strength, and sustainable weight management.',
    bullets: [
      'Dedicated women-friendly training hours & attentive guidance',
      'Beginner-friendly machine orientation with zero intimidation',
      'Combines light strength toning with core & cardio conditioning',
    ],
    timing: 'Morning 9:00–10:45 AM & Evening 4:30–6:30 PM',
    goalOption: "Women's Batch",
  },
  dance: {
    title: 'Dance, Zumba & Yoga',
    badge: 'High-Energy Rhythm & Mindful Flexibility',
    img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80',
    fallback: 'https://placehold.co/800x600/131418/EF233C?text=Dance+Zumba+Yoga',
    alt: 'Dance, Zumba and Yoga at The Bull Fitness Centre',
    desc: 'Break away from routine workouts with energetic group Zumba/dance fitness sessions and restorative morning Yoga for posture, mobility, and stress relief.',
    bullets: [
      'Burn 450+ calories per session in upbeat group dance classes',
      'Morning Pranayama, Surya Namaskar & deep mobility flows',
      'Included with Quarterly & 6-Month Pro memberships',
    ],
    timing: 'Morning 7:00–8:00 AM & Evening 6:30–7:30 PM',
    goalOption: 'Dance & Yoga',
  },
};

const BATCH_SCHEDULE = [
  {
    time: '6:00 AM – 8:30 AM',
    title: 'Early Bird Strength & Heavy Lifting',
    trainer: 'Head Floor Coach',
    tag: 'morning',
    badge: 'Morning Shift',
  },
  {
    time: '7:00 AM – 8:00 AM',
    title: 'Power Yoga & Mobility Flow',
    trainer: 'Yoga Specialist',
    tag: 'morning dance',
    badge: 'Dance & Yoga',
  },
  {
    time: '9:00 AM – 10:45 AM',
    title: "Women's Special Toning & Cardio",
    trainer: 'Dedicated Coach',
    tag: 'morning women',
    badge: "Women's Only",
  },
  {
    time: '4:00 PM – 6:30 PM',
    title: 'Student Evening Batch',
    trainer: 'Strength Team',
    tag: 'evening',
    badge: 'Evening Shift',
  },
  {
    time: '5:00 PM – 6:30 PM',
    title: "Women's Evening Fitness & Core",
    trainer: 'Dedicated Coach',
    tag: 'evening women',
    badge: "Women's Only",
  },
  {
    time: '6:30 PM – 7:30 PM',
    title: 'High-Energy Zumba & Dance Fitness',
    trainer: 'Dance Instructor',
    tag: 'evening dance',
    badge: 'Dance & Yoga',
  },
  {
    time: '7:30 PM – 10:00 PM',
    title: 'Prime Evening Hypertrophy & HIIT',
    trainer: 'Full Coaching Staff',
    tag: 'evening',
    badge: 'Evening Shift',
  },
];

const GALLERY_ITEMS = [
  {
    thumb: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80',
    full: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=80',
    fallback: 'https://placehold.co/600x450/131418/EF233C?text=Weights+Zone',
    alt: 'Olympic Weights Zone',
    label: 'Weights Floor',
    labelClass: 'text-goldVolt',
    cardTitle: 'Olympic Barbell & Rack Zone',
    lightboxTitle: 'Olympic Weights & Barbell Zone',
    lightboxDesc:
      'Heavy-duty racks, benches, and calibrated plates for progressive strength training.',
  },
  {
    thumb: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=800&q=80',
    full: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=1400&q=80',
    fallback: 'https://placehold.co/600x450/131418/EF233C?text=Cardio+Deck',
    alt: 'Cardio Endurance Zone',
    label: 'Cardio Zone',
    labelClass: 'text-crimson',
    cardTitle: 'Treadmills & HIIT Deck',
    lightboxTitle: 'Commercial Cardio & Endurance Deck',
    lightboxDesc:
      'Motorized treadmills, cross-trainers, and spin bikes for high-burn cardio sessions.',
  },
  {
    thumb: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80',
    full: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1400&q=80',
    fallback: 'https://placehold.co/600x450/131418/EF233C?text=Pro+Coaching',
    alt: 'Personal Coaching',
    label: 'Guided Training',
    labelClass: 'text-goldVolt',
    cardTitle: 'Certified Floor Trainers',
    lightboxTitle: 'Certified Personal Floor Coaching',
    lightboxDesc:
      'One-on-one posture correction, beginner orientation, and custom workout tracking.',
  },
  {
    thumb: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
    full: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1400&q=80',
    fallback: 'https://placehold.co/600x450/131418/EF233C?text=Group+Studio',
    alt: 'Dance and Yoga Studio',
    label: 'Studio Floor',
    labelClass: 'text-pink-400',
    cardTitle: 'Zumba, Dance & Yoga',
    lightboxTitle: 'Group Dance, Zumba & Yoga Studio',
    lightboxDesc:
      'Spacious studio floor for morning yoga, flexibility drills, and high-energy Zumba.',
  },
];

interface ConfirmationState {
  name: string;
  goal: string;
  shift: string;
  isStudent: boolean;
  waHref: string;
}

export function PublicWebsite() {
  // Toast notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((title: string, msg: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, msg }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // 1. Scroll Reveal Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );
    const elements = document.querySelectorAll('.reveal-up');
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // 3. Training Programs Switcher
  const [activeProgramKey, setActiveProgramKey] = useState<ProgramKey>('strength');
  const activeProgram = PROGRAMS_DATA[activeProgramKey];

  // 4. BMI & Macro Calculator
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(68);
  const [calcGoal, setCalcGoal] = useState<CalcGoal>('Muscle Gain');

  const heightM = heightCm / 100;
  const bmiNum = weightKg / (heightM * heightM);
  const bmiStr = bmiNum.toFixed(1);

  let bmiCategoryText = 'Healthy Weight';
  let bmiCategoryClass =
    'px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
  if (bmiNum < 18.5) {
    bmiCategoryText = 'Underweight • Bulk Focus';
    bmiCategoryClass =
      'px-3 py-1 rounded-full text-xs font-extrabold bg-amber-500/20 text-goldVolt border border-goldVolt/30';
  } else if (bmiNum < 25) {
    bmiCategoryText = 'Healthy Weight';
    bmiCategoryClass =
      'px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
  } else if (bmiNum < 30) {
    bmiCategoryText = 'Overweight • Lean Cut';
    bmiCategoryClass =
      'px-3 py-1 rounded-full text-xs font-extrabold bg-orange-500/20 text-orange-400 border border-orange-500/30';
  } else {
    bmiCategoryText = 'High BMI • Fat Loss Track';
    bmiCategoryClass =
      'px-3 py-1 rounded-full text-xs font-extrabold bg-crimson/20 text-crimson border border-crimson/30';
  }

  const baseCalories = weightKg * 31;
  let targetCalories = Math.round(baseCalories + 350);
  let proteinGrams = Math.round(weightKg * 2.0);
  let recProg = 'Strength & Hypertrophy';

  if (calcGoal === 'Fat Loss') {
    targetCalories = Math.round(baseCalories - 450);
    proteinGrams = Math.round(weightKg * 1.8);
    recProg = 'Cardio & Fat Loss';
  } else if (calcGoal === 'Muscle Gain') {
    targetCalories = Math.round(baseCalories + 350);
    proteinGrams = Math.round(weightKg * 2.0);
    recProg = 'Strength & Hypertrophy';
  } else {
    targetCalories = Math.round(baseCalories);
    proteinGrams = Math.round(weightKg * 1.4);
    recProg = 'Dance, Zumba & Yoga';
  }

  // 4. Student ID Discount Toggle
  const [isStudentPricing, setIsStudentPricing] = useState(false);

  // 6. Schedule Filter
  const [scheduleFilter, setScheduleFilter] = useState<ScheduleFilter>('all');
  const filteredSchedule =
    scheduleFilter === 'all'
      ? BATCH_SCHEDULE
      : BATCH_SCHEDULE.filter((b) => b.tag.includes(scheduleFilter));

  // 7. Lightbox Modal
  const [lightbox, setLightbox] = useState<{ img: string; title: string; desc: string } | null>(
    null
  );

  // 8. Trial Pass Form
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formGoal, setFormGoal] = useState('Muscle Gain');
  const [formShift, setFormShift] = useState('Evening (4:00 PM - 10:00 PM)');
  const [formIsStudent, setFormIsStudent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationState | null>(null);

  const handleToggleStudentPricing = (checked: boolean) => {
    setIsStudentPricing(checked);
    setFormIsStudent(checked);
  };

  const lockProgramToTrial = () => {
    setFormGoal(activeProgram.goalOption);
    document.getElementById('trial-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const applyCalcToTrialForm = () => {
    setFormGoal(calcGoal === 'Stamina & Yoga' ? 'Dance & Yoga' : calcGoal);
    document.getElementById('trial-section')?.scrollIntoView({ behavior: 'smooth' });
    showToast('Goal Applied', `${calcGoal} pre-selected in your Free Trial Pass form.`);
  };

  const selectMembershipForWhatsApp = (
    planName: string,
    regularPrice: number,
    studentPrice: number
  ) => {
    const priceText = `₹${(isStudentPricing ? studentPrice : regularPrice).toLocaleString('en-IN')}`;
    const msg = encodeURIComponent(
      `Namaste The Bull Fitness Centre (Chanakyapuri, Sehore), I want to join the *${planName}* (${priceText}${
        isStudentPricing ? ' with Student ID Offer' : ''
      }). Please share registration details!`
    );
    window.open(`https://wa.me/919039101714?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  const handleTrialSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const name = formName.trim();
    const phone = formPhone.trim();
    if (!name || !phone) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          goal: formGoal,
          shift: formShift,
          isStudent: formIsStudent,
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || 'Could not activate trial pass. Please try again.');
      }

      const waMsg = encodeURIComponent(
        `Namaste The Bull Fitness Centre, I just activated my Free 1-Day Trial Pass on your website:\n• Name: ${name}\n• Goal: ${formGoal}\n• Shift: ${formShift}\n• Student ID Discount: ${
          formIsStudent ? 'Yes (Student ID)' : 'No'
        }\nPlease confirm my session timing!`
      );

      setConfirmation({
        name,
        goal: formGoal,
        shift: formShift,
        isStudent: formIsStudent,
        waHref: `https://wa.me/919039101714?text=${waMsg}`,
      });

      showToast('Trial Pass Activated!', `${name}, your Free 1-Day Trial Pass is confirmed.`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetTrialForm = () => {
    setFormName('');
    setFormPhone('');
    setFormGoal('Muscle Gain');
    setFormShift('Evening (4:00 PM - 10:00 PM)');
    setFormIsStudent(isStudentPricing);
    setFormError(null);
    setConfirmation(null);
  };

  const formatRupees = (val: number) => `₹${val.toLocaleString('en-IN')}`;

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <main id="member-view" className="block">
        {/* Sticky Navigation + Live Gym Shift Status */}
        <header className="sticky top-0 z-40 bg-obsidian/90 backdrop-blur-md border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
            {/* Brand Identity */}
            <a href="#hero" className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-crimson to-crimsonDark text-white flex items-center justify-center font-display font-bold text-xl tracking-wider shadow-lg border border-goldVolt/40">
                BULL
              </div>
              <div>
                <div className="font-display text-lg sm:text-xl font-bold tracking-wide text-white uppercase leading-none">
                  THE BULL <span className="text-crimson">FITNESS</span>
                </div>
                <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-goldVolt font-bold mt-1">
                  Chanakyapuri • Sehore
                </div>
              </div>
            </a>

            {/* Desktop Nav Links */}
            <nav className="hidden lg:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-gray-300">
              <a href="#programs" className="hover:text-crimson transition-colors">
                Programs
              </a>
              <a href="#calculator" className="hover:text-goldVolt transition-colors">
                BMI &amp; Macro Tool
              </a>
              <a href="#plans" className="hover:text-crimson transition-colors">
                Plans
              </a>
              <a href="#schedule" className="hover:text-crimson transition-colors">
                Batches
              </a>
              <a href="#gallery" className="hover:text-crimson transition-colors">
                Gallery
              </a>
            </nav>

            {/* Action Button */}
            <a
              href="#trial-section"
              className="bg-crimson hover:bg-crimsonDark text-white font-extrabold text-xs sm:text-sm px-4 sm:px-5 py-2.5 rounded-xl crimson-glow transition-all active:scale-95 shrink-0"
            >
              Free 1-Day Pass
            </a>
          </div>
        </header>

        {/* FULL-BLEED HERO SECTION WITH REAL GYM PHOTOGRAPHY */}
        <section id="hero" className="relative overflow-hidden border-b border-white/10">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1920&q=80"
              alt="The Bull Fitness Centre Heavy Weights & Training Floor Sehore"
              onError={(e) => {
                e.currentTarget.src =
                  'https://placehold.co/1920x1080/0A0A0C/EF233C?text=THE+BULL+FITNESS+CENTRE';
              }}
              className="w-full h-full object-cover object-center scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/90 to-obsidian/45" />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/40" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
            <div className="max-w-3xl">
              {/* Location Landmark Tag */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-goldVolt/50 text-goldVolt text-xs sm:text-sm font-bold mb-6">
                <span>📍 Sai Mandir Road Corner, Chanakyapuri, Sehore</span>
              </div>

              {/* Kinetic Display Headline */}
              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight leading-[1.03] text-white mb-6">
                UNLEASH YOUR <span className="text-crimson">STRENGTH</span> IN THE HEART OF{' '}
                <span className="text-goldVolt">SEHORE</span>
              </h1>

              {/* Value Proposition */}
              <p className="text-base sm:text-lg text-gray-200 leading-relaxed mb-8 max-w-2xl">
                Train on heavy-duty biomechanic machines with certified floor coaches. Featuring
                dedicated <strong className="text-white">Women’s Gym Batches</strong>, high-energy{' '}
                <strong className="text-white">Zumba &amp; Yoga</strong>, and exclusive{' '}
                <strong className="text-goldVolt">Student Discounts</strong>.
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
                <a
                  href="#trial-section"
                  className="bg-crimson hover:bg-crimsonDark text-white font-extrabold text-center px-7 py-4 rounded-xl crimson-glow transition-all flex items-center justify-center gap-2 text-sm sm:text-base uppercase tracking-wide"
                >
                  <span>Claim Free 1-Day Trial Pass</span>
                  <span>→</span>
                </a>

                <a
                  href="https://wa.me/919039101714?text=Namaste%20The%20Bull%20Fitness%20Centre%2C%20I%20visited%20your%20website%20and%20want%20to%20inquire%20about%20membership%20fees%20and%20a%20free%20trial%20pass."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-7 py-4 rounded-xl bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/25 text-white font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2.5"
                >
                  <span className="text-emerald-400 text-lg">💬</span>
                  <span>WhatsApp: 090391 01714</span>
                </a>
              </div>

              {/* Split Shift & Amenities Bar */}
              <div className="mt-9 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-gray-300">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-goldVolt" />
                  Morning: <strong className="text-white">6:00 AM – 10:45 AM</strong>
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-crimson" />
                  Evening: <strong className="text-white">4:00 PM – 10:00 PM</strong>
                </span>
                <span className="px-2.5 py-0.5 rounded bg-white/10 text-gray-200 text-xs font-semibold">
                  🅿️ Free Parking • 💳 GPay Accepted
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE TRAINING PROGRAMS SHOWCASE (WITH PHOTOS) */}
        <section
          id="programs"
          className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-up"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-crimson">
                Training Zones
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase text-white mt-1">
                Engineered For Every Fitness Goal
              </h2>
            </div>
            <p className="text-sm text-gray-400 max-w-md">
              Explore our four specialized training verticals—click any program tab to inspect
              equipment, coaching style, and recommended batches.
            </p>
          </div>

          {/* Program Interactive Tabs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 mb-8">
            <button
              type="button"
              onClick={() => setActiveProgramKey('strength')}
              className={`prog-tab p-3.5 sm:p-4 rounded-2xl text-left border transition-all ${
                activeProgramKey === 'strength'
                  ? 'bg-crimson border-crimson text-white shadow-lg'
                  : 'bg-charcoal border-white/10 text-gray-300 hover:border-crimson/50'
              }`}
            >
              <div
                className={`text-[11px] uppercase tracking-wider font-extrabold ${
                  activeProgramKey === 'strength' ? 'opacity-85' : 'text-crimson'
                }`}
              >
                Zone 01
              </div>
              <div className="font-display text-lg sm:text-xl font-bold uppercase mt-0.5 text-white">
                Strength &amp; Hypertrophy
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveProgramKey('cardio')}
              className={`prog-tab p-3.5 sm:p-4 rounded-2xl text-left border transition-all ${
                activeProgramKey === 'cardio'
                  ? 'bg-crimson border-crimson text-white shadow-lg'
                  : 'bg-charcoal border-white/10 text-gray-300 hover:border-crimson/50'
              }`}
            >
              <div
                className={`text-[11px] uppercase tracking-wider font-extrabold ${
                  activeProgramKey === 'cardio' ? 'opacity-85' : 'text-goldVolt'
                }`}
              >
                Zone 02
              </div>
              <div className="font-display text-lg sm:text-xl font-bold uppercase mt-0.5 text-white">
                Cardio &amp; Fat Loss
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveProgramKey('women')}
              className={`prog-tab p-3.5 sm:p-4 rounded-2xl text-left border transition-all ${
                activeProgramKey === 'women'
                  ? 'bg-crimson border-crimson text-white shadow-lg'
                  : 'bg-charcoal border-white/10 text-gray-300 hover:border-crimson/50'
              }`}
            >
              <div
                className={`text-[11px] uppercase tracking-wider font-extrabold ${
                  activeProgramKey === 'women' ? 'opacity-85' : 'text-pink-400'
                }`}
              >
                Zone 03
              </div>
              <div className="font-display text-lg sm:text-xl font-bold uppercase mt-0.5 text-white">
                Women’s Gym Batch
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveProgramKey('dance')}
              className={`prog-tab p-3.5 sm:p-4 rounded-2xl text-left border transition-all ${
                activeProgramKey === 'dance'
                  ? 'bg-crimson border-crimson text-white shadow-lg'
                  : 'bg-charcoal border-white/10 text-gray-300 hover:border-crimson/50'
              }`}
            >
              <div
                className={`text-[11px] uppercase tracking-wider font-extrabold ${
                  activeProgramKey === 'dance' ? 'opacity-85' : 'text-emerald-400'
                }`}
              >
                Zone 04
              </div>
              <div className="font-display text-lg sm:text-xl font-bold uppercase mt-0.5 text-white">
                Dance, Zumba &amp; Yoga
              </div>
            </button>
          </div>

          {/* Dynamic Program Detail Card */}
          <div className="bg-charcoal rounded-3xl overflow-hidden border border-white/10 shadow-2xl grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[380px] overflow-hidden bg-black">
              <img
                src={activeProgram.img}
                alt={activeProgram.alt}
                onError={(e) => {
                  e.currentTarget.src = activeProgram.fallback;
                }}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent lg:hidden" />
              <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md text-goldVolt border border-goldVolt/40 text-xs font-extrabold uppercase px-3.5 py-1.5 rounded-full">
                {activeProgram.badge}
              </div>
            </div>

            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-2xl sm:text-4xl font-bold uppercase text-white">
                  {activeProgram.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-300 mt-3 leading-relaxed">
                  {activeProgram.desc}
                </p>

                <ul className="mt-6 space-y-3 text-sm text-gray-200">
                  {activeProgram.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-center gap-3">
                      <span className="w-5 h-5 rounded-full bg-crimson/20 text-crimson flex items-center justify-center text-xs font-extrabold shrink-0">
                        ✓
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-gray-400 font-bold">
                    Active Timings
                  </div>
                  <div className="text-sm font-bold text-goldVolt">{activeProgram.timing}</div>
                </div>
                <button
                  type="button"
                  onClick={lockProgramToTrial}
                  className="bg-crimson hover:bg-crimsonDark text-white font-extrabold text-xs sm:text-sm px-5 py-3 rounded-xl crimson-glow transition-all"
                >
                  Book Free Trial in This Zone →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE BMI & DAILY MACRO/GOAL CALCULATOR */}
        <section
          id="calculator"
          className="py-16 sm:py-24 bg-charcoal/80 border-y border-white/10 reveal-up"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldVolt">
                Interactive Fitness Assessment
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase text-white mt-1">
                Instant BMI &amp; Daily Protein Calculator
              </h2>
              <p className="text-sm text-gray-400 mt-2">
                Slide your height and weight to calculate your exact BMI, daily calorie/protein
                target, and recommended program at The Bull Fitness Centre.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-obsidian rounded-3xl p-6 sm:p-10 border border-white/10 shadow-2xl">
              {/* Sliders & Goal Controls (Left 6 Cols) */}
              <div className="lg:col-span-6 space-y-6">
                {/* Height Slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label
                      htmlFor="bmi-height"
                      className="text-xs font-extrabold uppercase tracking-wider text-gray-300"
                    >
                      Height (cm)
                    </label>
                    <span className="font-display text-2xl font-bold text-goldVolt">
                      {heightCm} cm
                    </span>
                  </div>
                  <input
                    type="range"
                    id="bmi-height"
                    min={140}
                    max={210}
                    value={heightCm}
                    onChange={(e) => setHeightCm(parseInt(e.target.value, 10))}
                    className="w-full bull-slider"
                  />
                  <div className="flex justify-between text-[11px] text-gray-500 mt-1">
                    <span>140 cm (4&apos;7&quot;)</span>
                    <span>175 cm (5&apos;9&quot;)</span>
                    <span>210 cm (6&apos;10&quot;)</span>
                  </div>
                </div>

                {/* Weight Slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label
                      htmlFor="bmi-weight"
                      className="text-xs font-extrabold uppercase tracking-wider text-gray-300"
                    >
                      Current Weight (kg)
                    </label>
                    <span className="font-display text-2xl font-bold text-crimson">
                      {weightKg} kg
                    </span>
                  </div>
                  <input
                    type="range"
                    id="bmi-weight"
                    min={40}
                    max={140}
                    value={weightKg}
                    onChange={(e) => setWeightKg(parseInt(e.target.value, 10))}
                    className="w-full bull-slider"
                  />
                  <div className="flex justify-between text-[11px] text-gray-500 mt-1">
                    <span>40 kg</span>
                    <span>90 kg</span>
                    <span>140 kg</span>
                  </div>
                </div>

                {/* Goal Selector Pills */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-300 mb-2.5">
                    Select Primary Goal
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { value: 'Fat Loss', label: '🔥 Fat Loss' },
                        { value: 'Muscle Gain', label: '💪 Muscle Gain' },
                        { value: 'Stamina & Yoga', label: '⚡ Stamina / Yoga' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setCalcGoal(item.value)}
                        className={`calc-goal-btn py-3 px-2 rounded-xl text-xs font-extrabold border transition-all ${
                          calcGoal === item.value
                            ? 'border-crimson bg-crimson text-white shadow'
                            : 'border-white/15 bg-charcoal text-gray-300 hover:border-crimson'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Result Output Card (Right 6 Cols) */}
              <div className="lg:col-span-6 bg-gradient-to-br from-charcoal to-cardDark rounded-2xl p-6 sm:p-8 border border-goldVolt/30 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-gray-400 font-bold">
                      Your Calculated BMI
                    </div>
                    <div className="flex items-baseline gap-3 mt-1">
                      <span className="font-display text-4xl sm:text-5xl font-bold text-white">
                        {bmiStr}
                      </span>
                      <span className={bmiCategoryClass}>{bmiCategoryText}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] uppercase text-gray-400 font-bold">Target Zone</div>
                    <div className="text-sm font-extrabold text-goldVolt mt-1">{recProg}</div>
                  </div>
                </div>

                {/* Daily Calories & Protein Breakdown */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-obsidian/80 p-4 rounded-xl border border-white/10">
                    <div className="text-[11px] uppercase text-gray-400 font-bold">
                      Daily Calorie Target
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                      {targetCalories.toLocaleString('en-US')} kcal
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5">Adjusted for your goal</div>
                  </div>

                  <div className="bg-obsidian/80 p-4 rounded-xl border border-white/10">
                    <div className="text-[11px] uppercase text-gray-400 font-bold">
                      Daily Protein Intake
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-bold text-crimson mt-1">
                      {proteinGrams}g / day
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5">For optimal recovery</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={applyCalcToTrialForm}
                  className="w-full py-3.5 rounded-xl bg-goldVolt hover:brightness-105 text-obsidian font-extrabold text-xs sm:text-sm uppercase tracking-wide gold-glow transition-all"
                >
                  Lock This Plan &amp; Claim Free 1-Day Trial →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* MEMBERSHIP PLANS + STUDENT ID PRICE SLASHER */}
        <section
          id="plans"
          className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-up"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-crimson">
                Transparent Pricing
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase text-white mt-1">
                Memberships That Fit Every Budget
              </h2>
            </div>

            {/* Interactive Student ID Toggle */}
            <div className="bg-charcoal p-4 rounded-2xl border border-goldVolt/40 flex items-center justify-between gap-4 shadow-lg">
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-goldVolt flex items-center gap-1.5">
                  <span>🎓 Student ID Discount</span>
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  Toggle ON to unlock 20% instant discount for all students
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  id="student-discount-toggle"
                  checked={isStudentPricing}
                  onChange={(e) => handleToggleStudentPricing(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-goldVolt" />
              </label>
            </div>
          </div>

          {/* 3 Tier Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Monthly Plan */}
            <div className="bg-charcoal rounded-3xl p-7 border border-white/10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-gray-400">
                    1 Month Starter
                  </span>
                  {isStudentPricing && (
                    <span className="px-2.5 py-0.5 rounded-full bg-goldVolt/20 text-goldVolt text-[11px] font-extrabold">
                      Save 20%
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span
                    className={`font-display text-4xl sm:text-5xl font-bold ${
                      isStudentPricing ? 'text-goldVolt' : 'text-white'
                    }`}
                  >
                    {formatRupees(isStudentPricing ? 800 : 1000)}
                  </span>
                  {isStudentPricing && (
                    <span className="text-sm text-gray-500 line-through">₹1,000</span>
                  )}
                  <span className="text-xs text-gray-400">/ month</span>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Ideal to kickstart your fitness habit in Chanakyapuri.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-gray-300 border-t border-white/10 pt-5">
                  <li>✓ Full Strength &amp; Cardio Floor Access</li>
                  <li>✓ Morning or Evening Shift Flexibility</li>
                  <li>✓ Initial Body Measurement &amp; Goal Setup</li>
                  <li>✓ Free Parking &amp; GPay / UPI Payment</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => selectMembershipForWhatsApp('1 Month Starter', 1000, 800)}
                className="mt-8 w-full py-3.5 rounded-xl bg-cardDark hover:bg-white/10 border border-white/15 text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all"
              >
                Join Starter Plan →
              </button>
            </div>

            {/* Quarterly Plan (Highlighted) */}
            <div className="bg-gradient-to-b from-cardDark to-charcoal rounded-3xl p-7 border-2 border-crimson crimson-glow flex flex-col justify-between relative">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-crimson text-white text-[11px] font-extrabold uppercase tracking-wider px-4 py-1 rounded-full shadow">
                Most Popular Transformation
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-goldVolt">
                    3 Months Quarterly
                  </span>
                  {isStudentPricing && (
                    <span className="px-2.5 py-0.5 rounded-full bg-goldVolt text-obsidian text-[11px] font-extrabold">
                      Student Special
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span
                    className={`font-display text-4xl sm:text-5xl font-bold ${
                      isStudentPricing ? 'text-goldVolt' : 'text-white'
                    }`}
                  >
                    {formatRupees(isStudentPricing ? 2000 : 2500)}
                  </span>
                  {isStudentPricing && (
                    <span className="text-sm text-gray-400 line-through">₹2,500</span>
                  )}
                  <span className="text-xs text-gray-400">/ 3 months</span>
                </div>
                <p className="text-xs text-gray-300 mt-2">
                  90-day body transformation with structured diet &amp; workout splits.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-gray-200 border-t border-white/10 pt-5">
                  <li>✓ Everything in Monthly Plan</li>
                  <li>✓ Custom 12-Week Workout &amp; Diet Chart</li>
                  <li>✓ Access to Zumba, Dance &amp; Yoga Batches</li>
                  <li>✓ 7-Day Exam / Travel Membership Freeze</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  selectMembershipForWhatsApp('3 Months Quarterly Transformation', 2500, 2000)
                }
                className="mt-8 w-full py-4 rounded-xl bg-crimson hover:bg-crimsonDark text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider crimson-glow transition-all"
              >
                Lock Quarterly Plan →
              </button>
            </div>

            {/* Half-Yearly Plan */}
            <div className="bg-charcoal rounded-3xl p-7 border border-white/10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-gray-400">
                    6 Months Pro
                  </span>
                  {isStudentPricing && (
                    <span className="px-2.5 py-0.5 rounded-full bg-goldVolt/20 text-goldVolt text-[11px] font-extrabold">
                      Save 20%
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span
                    className={`font-display text-4xl sm:text-5xl font-bold ${
                      isStudentPricing ? 'text-goldVolt' : 'text-white'
                    }`}
                  >
                    {formatRupees(isStudentPricing ? 3600 : 4500)}
                  </span>
                  {isStudentPricing && (
                    <span className="text-sm text-gray-500 line-through">₹4,500</span>
                  )}
                  <span className="text-xs text-gray-400">/ 6 months</span>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Maximum value for committed lifters and athletes.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-gray-300 border-t border-white/10 pt-5">
                  <li>✓ Unlimited Gym + Cardio + Dance + Yoga</li>
                  <li>✓ Monthly Progress &amp; Strength Check-ins</li>
                  <li>✓ Priority Trainer Floor Guidance</li>
                  <li>✓ 2 Free Guest Passes for Friends</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => selectMembershipForWhatsApp('6 Months Pro', 4500, 3600)}
                className="mt-8 w-full py-3.5 rounded-xl bg-cardDark hover:bg-white/10 border border-white/15 text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all"
              >
                Join 6 Months Pro →
              </button>
            </div>
          </div>
        </section>

        {/* INTERACTIVE WEEKLY BATCH SCHEDULE FILTER */}
        <section
          id="schedule"
          className="py-16 sm:py-20 bg-charcoal/70 border-y border-white/10 reveal-up"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-goldVolt">
                  Daily Timings (Mon–Sat)
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white mt-1">
                  Batch &amp; Class Schedule
                </h2>
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'all', label: 'All Batches' },
                    { key: 'morning', label: '🌅 Morning' },
                    { key: 'evening', label: '🌆 Evening' },
                    { key: 'women', label: '💃 Women’s Only' },
                    { key: 'dance', label: '🧘 Dance & Yoga' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setScheduleFilter(item.key)}
                    className={`px-3.5 py-2 rounded-xl text-xs transition-all ${
                      scheduleFilter === item.key
                        ? 'font-extrabold bg-crimson text-white'
                        : 'font-bold bg-obsidian text-gray-300 border border-white/15 hover:border-crimson'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSchedule.map((b) => (
                <div
                  key={`${b.time}-${b.title}`}
                  className="bg-obsidian rounded-2xl p-5 border border-white/10 hover:border-goldVolt/40 transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-goldVolt">{b.time}</span>
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-white/10 text-gray-200">
                        {b.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold uppercase text-white mt-2">
                      {b.title}
                    </h3>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
                    <span>
                      Coach: <strong className="text-gray-200">{b.trainer}</strong>
                    </span>
                    <a href="#trial-section" className="text-crimson font-bold hover:underline">
                      Book Trial →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FACILITY GALLERY (WITH LIGHTBOX) & TRANSFORMATIONS */}
        <section
          id="gallery"
          className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-up"
        >
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-crimson">
              Inside The Arena
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase text-white mt-1">
              Equipment Floor &amp; Community
            </h2>
            <p className="text-sm text-gray-400 mt-2">
              Click any photo to inspect our weights floor, cardio line, and studio space in full
              screen.
            </p>
          </div>

          {/* Clickable Equipment Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
            {GALLERY_ITEMS.map((item) => (
              <div
                key={item.cardTitle}
                onClick={() =>
                  setLightbox({
                    img: item.full,
                    title: item.lightboxTitle,
                    desc: item.lightboxDesc,
                  })
                }
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-charcoal cursor-pointer border border-white/10"
              >
                <img
                  src={item.thumb}
                  alt={item.alt}
                  onError={(e) => {
                    e.currentTarget.src = item.fallback;
                  }}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent p-4 flex flex-col justify-end">
                  <span className={`text-[10px] font-extrabold uppercase ${item.labelClass}`}>
                    {item.label}
                  </span>
                  <h3 className="font-display text-lg font-bold text-white uppercase">
                    {item.cardTitle}
                  </h3>
                </div>
              </div>
            ))}
          </div>

          {/* Community & Member Spotlight Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-charcoal rounded-2xl p-6 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase text-goldVolt">
                  ⭐⭐⭐⭐⭐ Google Review
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 text-gray-300">
                  Chanakyapuri Member
                </span>
              </div>
              <p className="text-sm text-gray-200 leading-relaxed italic">
                &quot;Best gym in Chanakyapuri for students! Modern machines, supportive trainers
                who actually check your form, and zero overcrowding in the morning batch.&quot;
              </p>
              <div className="mt-4 text-xs font-bold text-white">
                — Rohit Mewada, B.Com Student
              </div>
            </div>

            <div className="bg-charcoal rounded-2xl p-6 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase text-goldVolt">
                  ⭐⭐⭐⭐⭐ Google Review
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-pink-500/15 text-pink-300">
                  Women&apos;s Batch
                </span>
              </div>
              <p className="text-sm text-gray-200 leading-relaxed italic">
                &quot;Very safe and motivating environment for women in Sehore. Lost 6 kg in 3
                months combining cardio and evening dance fitness sessions!&quot;
              </p>
              <div className="mt-4 text-xs font-bold text-white">— Priyanka Rathore, Sehore</div>
            </div>

            <div className="bg-charcoal rounded-2xl p-6 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase text-goldVolt">
                  ⭐⭐⭐⭐⭐ Google Review
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-crimson/20 text-crimson">
                  Strength &amp; Muscle
                </span>
              </div>
              <p className="text-sm text-gray-200 leading-relaxed italic">
                &quot;Clean restrooms, easy bike/car parking right outside on Sai Mandir Road
                corner, and super motivating gym vibe. Worth every rupee.&quot;
              </p>
              <div className="mt-4 text-xs font-bold text-white">
                — Abhishek Parmar, Chanakyapuri
              </div>
            </div>
          </div>
        </section>

        {/* CLAIM FREE 1-DAY TRIAL PASS FORM */}
        <section
          id="trial-section"
          className="py-16 sm:py-24 bg-gradient-to-b from-charcoal to-obsidian border-t border-white/10 reveal-up"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Copy */}
              <div className="lg:col-span-5 space-y-5">
                <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-crimson">
                  Zero-Cost Trial Pass
                </span>
                <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase text-white leading-tight">
                  Train Free For 1 Day Before You Decide
                </h2>
                <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                  Step inside <strong className="text-white">The Bull Fitness Centre</strong>, test
                  our weights and cardio deck, and get a free fitness consultation with our
                  trainers.
                </p>

                <div className="bg-obsidian rounded-2xl p-5 border border-white/10 space-y-3 text-xs sm:text-sm text-gray-300">
                  <div className="font-display text-lg font-bold uppercase text-goldVolt">
                    How Your Digital Pass Works:
                  </div>
                  <p>1. Fill out your name, WhatsApp number, and preferred shift.</p>
                  <p>2. Your pass syncs instantly to our front desk tracker.</p>
                  <p>3. Walk in at Sai Mandir Road Corner &amp; start your session!</p>
                </div>
              </div>

              {/* Right Form Card */}
              <div className="lg:col-span-7 bg-obsidian rounded-3xl p-6 sm:p-9 border border-crimson/40 shadow-2xl">
                {!confirmation ? (
                  <form id="trial-pass-form" onSubmit={handleTrialSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="form-name"
                          className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-1.5"
                        >
                          Full Name *
                        </label>
                        <input
                          type="text"
                          id="form-name"
                          required
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          placeholder="e.g., Kunal Sharma"
                          className="w-full px-4 py-3 rounded-xl bg-charcoal border border-white/15 text-white focus:border-crimson outline-none text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="form-phone"
                          className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-1.5"
                        >
                          WhatsApp Number *
                        </label>
                        <input
                          type="tel"
                          id="form-phone"
                          required
                          value={formPhone}
                          onChange={(e) => setFormPhone(e.target.value)}
                          placeholder="e.g., 98260 XXXXX"
                          className="w-full px-4 py-3 rounded-xl bg-charcoal border border-white/15 text-white focus:border-crimson outline-none text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="form-goal"
                          className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-1.5"
                        >
                          Fitness Goal *
                        </label>
                        <select
                          id="form-goal"
                          value={formGoal}
                          onChange={(e) => setFormGoal(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-charcoal border border-white/15 text-white focus:border-crimson outline-none text-sm"
                        >
                          <option value="Muscle Gain">Strength &amp; Muscle Gain</option>
                          <option value="Fat Loss">Cardio &amp; Fat Loss</option>
                          <option value="Women's Batch">Women&apos;s Gym Batch</option>
                          <option value="Dance & Yoga">Zumba, Dance &amp; Yoga</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="form-shift"
                          className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-1.5"
                        >
                          Preferred Shift *
                        </label>
                        <select
                          id="form-shift"
                          value={formShift}
                          onChange={(e) => setFormShift(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-charcoal border border-white/15 text-white focus:border-crimson outline-none text-sm"
                        >
                          <option value="Morning (6:00 AM - 10:45 AM)">
                            Morning (6:00 AM – 10:45 AM)
                          </option>
                          <option value="Evening (4:00 PM - 10:00 PM)">
                            Evening (4:00 PM – 10:00 PM)
                          </option>
                        </select>
                      </div>
                    </div>

                    {/* Student vs Regular Toggle */}
                    <label className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-charcoal border border-goldVolt/30 cursor-pointer hover:border-goldVolt transition-all">
                      <div>
                        <div className="text-sm font-extrabold text-white">
                          🎓 Student (Valid Student ID)
                        </div>
                        <div className="text-xs text-gray-400">
                          Apply 20% Student ID discount eligibility to my trial pass
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        id="form-is-student"
                        checked={formIsStudent}
                        onChange={(e) => setFormIsStudent(e.target.checked)}
                        className="w-5 h-5 accent-goldVolt rounded cursor-pointer"
                      />
                    </label>

                    {formError && (
                      <div className="p-3 rounded-xl bg-crimson/15 border border-crimson/40 text-xs font-semibold text-crimson">
                        {formError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-crimson hover:bg-crimsonDark disabled:opacity-60 text-white font-extrabold py-4 rounded-xl crimson-glow transition-all text-sm sm:text-base uppercase tracking-wider"
                    >
                      {submitting ? 'Activating Pass...' : 'Activate Free 1-Day Trial Pass →'}
                    </button>
                  </form>
                ) : (
                  <div id="form-confirmation" className="text-center py-6 space-y-5">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center text-3xl font-extrabold border border-emerald-500/40">
                      ✓
                    </div>
                    <div>
                      <h3 className="font-display text-3xl font-bold uppercase text-white">
                        Pass Activated!
                      </h3>
                      <p className="text-sm text-gray-300 mt-2 max-w-md mx-auto">
                        <strong>{confirmation.name}</strong>, your Free 1-Day Trial Pass for{' '}
                        <strong>{confirmation.goal}</strong> ({confirmation.shift}) is active
                        {confirmation.isStudent && (
                          <>
                            {' '}
                            with <strong>20% Student Discount</strong>
                          </>
                        )}
                        .
                      </p>
                    </div>

                    <div className="bg-charcoal rounded-2xl p-4 text-xs text-gray-300 border border-goldVolt/40 max-w-md mx-auto">
                      <strong className="text-goldVolt">Front Desk Confirmed:</strong> Your pass has
                      been logged with our Chanakyapuri reception team. Walk in at Sai Mandir Road
                      Corner!
                    </div>

                    <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                      <a
                        href={confirmation.waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all"
                      >
                        💬 Send Pass on WhatsApp
                      </a>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={resetTrialForm}
                        className="text-xs text-gray-400 underline hover:text-white"
                      >
                        Submit another trial pass
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER WITH GMB DETAILS, ATTRIBUTION & OWNER LOGIN */}
        <footer className="bg-black border-t border-white/10 pt-14 pb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-white/10">
              <div>
                <div className="font-display text-2xl font-bold uppercase text-white">
                  THE BULL <span className="text-crimson">FITNESS CENTRE</span>
                </div>
                <p className="text-sm text-gray-400 mt-3 leading-relaxed">
                  📍 Sai Mandir Road Corner,
                  <br />
                  Chanakyapuri, Sehore, Madhya Pradesh 466001
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href="tel:09039101714"
                    className="px-4 py-2 rounded-xl bg-charcoal hover:bg-white/10 text-white text-xs font-bold border border-white/15"
                  >
                    📞 090391 01714
                  </a>
                  <a
                    href="https://wa.me/919039101714"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-600/20 text-emerald-400 text-xs font-bold border border-emerald-500/30"
                  >
                    💬 WhatsApp Us
                  </a>
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-goldVolt mb-3">
                  Operating Hours
                </div>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>Mon – Sat (Morning)</span>
                    <strong className="text-white">6:00 AM – 10:45 AM</strong>
                  </li>
                  <li className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>Mon – Sat (Evening)</span>
                    <strong className="text-white">4:00 PM – 10:00 PM</strong>
                  </li>
                  <li className="flex justify-between text-crimson font-semibold">
                    <span>Sunday</span>
                    <span>Closed</span>
                  </li>
                </ul>
              </div>

              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-goldVolt mb-3">
                  Amenities &amp; Payments
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-3 py-1.5 rounded-lg bg-charcoal text-gray-300 border border-white/10">
                    🅿️ Free Parking Lot
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-charcoal text-gray-300 border border-white/10">
                    🛣️ Street Parking
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-charcoal text-gray-300 border border-white/10">
                    🚻 Restroom
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-charcoal text-goldVolt border border-goldVolt/30 font-bold">
                    💳 Google Pay Accepted
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <span>© 2026 The Bull Fitness Centre, Chanakyapuri, Sehore.</span>
                <span className="text-white/20">•</span>
                <Link
                  href="/login"
                  className="text-gray-400 hover:text-goldVolt font-semibold transition-colors underline underline-offset-4"
                >
                  Owner Login
                </Link>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-charcoal border border-white/10 text-gray-300">
                Interactive Demo built for{' '}
                <strong className="text-white">The Bull Fitness Centre</strong> by{' '}
                <a
                  href="https://iamrohanyadav.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-goldVolt font-bold underline"
                >
                  Rohan Yadav
                </a>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Facility Lightbox Modal */}
      {lightbox && (
        <div
          id="lightbox-modal"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-charcoal rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/75 text-white hover:bg-crimson flex items-center justify-center font-bold"
            >
              ✕
            </button>
            <img
              src={lightbox.img}
              alt={lightbox.title}
              className="w-full max-h-[70vh] object-cover"
            />
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold uppercase text-white">
                  {lightbox.title}
                </h3>
                <p className="text-xs text-gray-400 mt-1">{lightbox.desc}</p>
              </div>
              <a
                href="#trial-section"
                onClick={() => setLightbox(null)}
                className="bg-crimson text-white text-xs font-extrabold px-4 py-2.5 rounded-xl shrink-0 text-center"
              >
                Try This Zone Free
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
