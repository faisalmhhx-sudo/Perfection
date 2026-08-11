import React, { useState, useEffect, useMemo } from "react";
import {
  Home,
  Dumbbell,
  Bell,
  Crown,
  ChevronLeft,
  Ruler,
  Scale,
  Cake,
  Flame,
  Droplets,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Sparkles,
  Play,
  X,
  Users,
  Moon,
  BellRing,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  التصميم: لوحة قياس رياضية داكنة بلمسة ذهبية دافئة                  */
/* ------------------------------------------------------------------ */
const C = {
  bg: "#0A100E",
  bgGrad: "linear-gradient(160deg,#0A100E 0%,#0F1613 55%,#0B1210 100%)",
  surface: "#141C19",
  surface2: "#1B2622",
  border: "#233029",
  gold: "#E3A335",
  goldSoft: "#F1C878",
  teal: "#2FBDAE",
  orange: "#DD8A3E",
  red: "#C24B3E",
  green: "#4CAF7D",
  text: "#F3EFE4",
  muted: "#8FA39C",
  mutedDim: "#5E6E67",
};

const FONTS_LINK =
  "https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&family=Almarai:wght@300;400;700;800&display=swap";

/* ------------------------------------------------------------------ */
/*  دوال الحساب                                                       */
/* ------------------------------------------------------------------ */
function calcBMI(weightKg, heightCm) {
  const h = heightCm / 100;
  return weightKg / (h * h);
}

function bmiInfo(bmi) {
  if (bmi < 18.5) return { label: "نحافة", zone: 0, color: C.teal };
  if (bmi < 25) return { label: "وزن مثالي", zone: 1, color: C.gold };
  if (bmi < 30) return { label: "وزن زائد", zone: 2, color: C.orange };
  return { label: "سمنة", zone: 3, color: C.red };
}

function idealWeightRange(heightCm) {
  const h = heightCm / 100;
  return { min: 18.5 * h * h, max: 24.9 * h * h };
}

function calcBMR(gender, weightKg, heightCm, age) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === "male" ? base + 5 : base - 161;
}

const ACTIVITY = [
  { id: "sedentary", label: "خامل (بدون رياضة)", mult: 1.2 },
  { id: "light", label: "نشاط خفيف (1-3 أيام/أسبوع)", mult: 1.375 },
  { id: "moderate", label: "نشاط متوسط (3-5 أيام/أسبوع)", mult: 1.55 },
  { id: "active", label: "نشاط عالي (6-7 أيام/أسبوع)", mult: 1.725 },
  { id: "veryActive", label: "نشاط عالي جداً (رياضي/عمل بدني)", mult: 1.9 },
];

const GOALS = [
  { id: "lose", label: "خسارة وزن", icon: TrendingDown },
  { id: "maintain", label: "المحافظة على الوزن", icon: CheckCircle2 },
  { id: "gain", label: "زيادة كتلة عضلية", icon: TrendingUp },
];

function goalAdjust(tdee, goal) {
  if (goal === "lose") return tdee - 500;
  if (goal === "gain") return tdee + 400;
  return tdee;
}

function macros(calories) {
  const protein = (calories * 0.3) / 4;
  const carbs = (calories * 0.45) / 4;
  const fat = (calories * 0.25) / 9;
  return { protein, carbs, fat };
}

const EXERCISES = {
  lose: [
    { title: "كارديو حرق الدهون", q: "تمارين كارديو حرق الدهون في المنزل" },
    { title: "تمارين HIIT سريعة", q: "تمارين HIIT حرق دهون للمبتدئين" },
    { title: "تمارين البطن والخصر", q: "تمارين البطن وشد الخصر" },
    { title: "المشي السريع والأيروبيك", q: "تمارين الأيروبيك للمبتدئين" },
  ],
  gain: [
    { title: "تمارين المقاومة الأساسية", q: "تمارين حديد لزيادة الكتلة العضلية" },
    { title: "تمارين الصدر والكتف", q: "تمارين الصدر والاكتاف في الجيم" },
    { title: "تمارين الظهر والسحب", q: "تمارين الظهر بالحديد" },
    { title: "تمارين الأرجل الأساسية", q: "تمارين الأرجل سكوات" },
  ],
  maintain: [
    { title: "لياقة عامة متكاملة", q: "تمارين لياقة بدنية عامة في المنزل" },
    { title: "تمارين المرونة والإطالة", q: "تمارين الإطالة والمرونة" },
    { title: "تمارين قوة معتدلة", q: "تمارين قوة بالوزن الجسم" },
    { title: "يوغا للاسترخاء واللياقة", q: "تمارين يوغا للمبتدئين" },
  ],
};

const REMINDERS_DEFAULT = [
  { id: "water", label: "شرب الماء", time: "10:00", icon: Droplets, on: true },
  { id: "workout", label: "موعد التمرين", time: "17:30", icon: Dumbbell, on: true },
  { id: "weight", label: "وزن نفسك (أسبوعياً)", time: "08:00", icon: Scale, on: false },
  { id: "sleep", label: "موعد النوم", time: "23:00", icon: Moon, on: true },
];

/* ------------------------------------------------------------------ */
/*  مكونات صغيرة                                                       */
/* ------------------------------------------------------------------ */
function BMIGauge({ bmi }) {
  const clamped = Math.max(14, Math.min(bmi, 38));
  const pct = (clamped - 14) / (38 - 14);
  const angle = -90 + pct * 180;
  const info = bmiInfo(bmi);

  const zones = [
    { color: C.teal, from: 14, to: 18.5 },
    { color: C.gold, from: 18.5, to: 25 },
    { color: C.orange, from: 25, to: 30 },
    { color: C.red, from: 30, to: 38 },
  ];

  const R = 90;
  const CX = 100;
  const CY = 100;

  function arcPath(fromVal, toVal) {
    const a1 = -180 + ((fromVal - 14) / (38 - 14)) * 180;
    const a2 = -180 + ((toVal - 14) / (38 - 14)) * 180;
    const toXY = (a) => {
      const rad = (a * Math.PI) / 180;
      return [CX + R * Math.cos(rad), CY + R * Math.sin(rad)];
    };
    const [x1, y1] = toXY(a1);
    const [x2, y2] = toXY(a2);
    return `M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`;
  }

  const needleRad = (angle * Math.PI) / 180;
  const nx = CX + (R - 14) * Math.cos(needleRad);
  const ny = CY + (R - 14) * Math.sin(needleRad);

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 200 115" className="w-64 h-auto">
        {zones.map((z, i) => (
          <path
            key={i}
            d={arcPath(z.from, z.to)}
            stroke={z.color}
            strokeWidth="12"
            fill="none"
            strokeLinecap="butt"
            opacity="0.9"
          />
        ))}
        <line
          x1={CX}
          y1={CY}
          x2={nx}
          y2={ny}
          stroke={C.text}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx={CX} cy={CY} r="5" fill={C.text} />
      </svg>
      <div className="text-center -mt-2">
        <div style={{ fontFamily: "Tajawal", fontWeight: 900, fontSize: 40, color: C.text }}>
          {bmi.toFixed(1)}
        </div>
        <div
          style={{
            fontFamily: "Almarai",
            fontWeight: 700,
            color: info.color,
            fontSize: 15,
            marginTop: 2,
          }}
        >
          {info.label}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, unit, accent }) {
  return (
    <div
      className="flex-1 rounded-2xl p-3 flex flex-col gap-1"
      style={{ background: C.surface, border: `1px solid ${C.border}` }}
    >
      <div className="flex items-center gap-1.5" style={{ color: accent }}>
        <Icon size={15} />
        <span style={{ fontFamily: "Almarai", fontSize: 11.5, color: C.muted }}>{label}</span>
      </div>
      <div style={{ fontFamily: "Tajawal", fontWeight: 800, fontSize: 20, color: C.text }}>
        {value}
        <span style={{ fontFamily: "Almarai", fontSize: 12, color: C.muted, marginRight: 4 }}>
          {unit}
        </span>
      </div>
    </div>
  );
}

function MacroBar({ label, grams, calPerGram, totalCal, color }) {
  const cal = grams * calPerGram;
  const pct = Math.round((cal / totalCal) * 100);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-baseline">
        <span style={{ fontFamily: "Almarai", fontSize: 13, color: C.text, fontWeight: 700 }}>
          {label}
        </span>
        <span style={{ fontFamily: "Tajawal", fontSize: 13, color: C.muted }}>
          {Math.round(grams)} جم · {pct}٪
        </span>
      </div>
      <div className="w-full h-2 rounded-full" style={{ background: C.surface2 }}>
        <div
          className="h-2 rounded-full"
          style={{ width: `${pct}%`, background: color, transition: "width .6s ease" }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  شاشة الترحيب / الشعار                                              */
/* ------------------------------------------------------------------ */
function Splash({ onStart }) {
  return (
    <div className="flex flex-col h-full items-center justify-between px-8 py-10">
      <div className="flex-1 flex flex-col items-center justify-center gap-5">
        <div
          className="w-24 h-24 rounded-3xl flex items-center justify-center relative"
          style={{
            background: "linear-gradient(150deg,#F1C878,#E3A335 60%,#B97B1F)",
            boxShadow: "0 12px 30px rgba(227,163,53,0.35)",
          }}
        >
          <span style={{ fontFamily: "Tajawal", fontWeight: 900, fontSize: 42, color: "#1A1305" }}>
            P
          </span>
          <div
            className="absolute -bottom-2 -left-2 w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: C.teal, border: `3px solid ${C.bg}` }}
          >
            <Dumbbell size={14} color="#06201C" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span
            style={{
              fontFamily: "Tajawal",
              fontWeight: 900,
              fontSize: 30,
              color: C.text,
              letterSpacing: "0.5px",
            }}
          >
            Perfection
          </span>
          <span style={{ fontFamily: "Almarai", fontSize: 13, color: C.muted, textAlign: "center" }}>
            رفيقك نحو جسمك المثالي
          </span>
        </div>

        <div className="flex gap-2 mt-2">
          {["حاسبة الجسم", "خطة تمارين", "تذكيرات"].map((t, i) => (
            <span
              key={i}
              className="px-3 py-1.5 rounded-full"
              style={{
                background: C.surface,
                border: `1px solid ${C.border}`,
                fontFamily: "Almarai",
                fontSize: 10.5,
                color: C.muted,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={onStart}
        className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
        style={{
          background: C.gold,
          color: "#1A1305",
          fontFamily: "Tajawal",
          fontWeight: 800,
          fontSize: 15,
        }}
      >
        ابدأ رحلتك
        <ChevronLeft size={18} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  شاشة الإدخال (Onboarding)                                          */
/* ------------------------------------------------------------------ */
function Onboarding({ onSubmit }) {
  const [gender, setGender] = useState("male");
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("75");
  const [age, setAge] = useState("28");
  const [activity, setActivity] = useState("moderate");
  const [goal, setGoal] = useState("lose");

  const valid = +height > 0 && +weight > 0 && +age > 0;

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-7 pb-4">
        <div
          style={{
            fontFamily: "Tajawal",
            fontWeight: 900,
            fontSize: 23,
            color: C.text,
            letterSpacing: "-0.3px",
          }}
        >
          هيّئ ملفك الرياضي
        </div>
        <div style={{ fontFamily: "Almarai", fontSize: 12.5, color: C.muted, marginTop: 4 }}>
          بيانات دقيقة تعطيك نتائج أدق لجسمك المثالي
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4 flex flex-col gap-4">
        {/* الجنس */}
        <div className="flex gap-3">
          {[
            { id: "male", label: "رجال" },
            { id: "female", label: "نساء" },
          ].map((g) => (
            <button
              key={g.id}
              onClick={() => setGender(g.id)}
              className="flex-1 rounded-2xl py-3 flex items-center justify-center gap-2"
              style={{
                background: gender === g.id ? C.gold : C.surface,
                border: `1px solid ${gender === g.id ? C.gold : C.border}`,
                color: gender === g.id ? "#1A1305" : C.text,
                fontFamily: "Tajawal",
                fontWeight: 800,
                fontSize: 14,
                transition: "all .2s",
              }}
            >
              <Users size={16} />
              {g.label}
            </button>
          ))}
        </div>

        {/* الطول / الوزن / العمر */}
        <div className="grid grid-cols-3 gap-2.5">
          <Field icon={Ruler} label="الطول (سم)" value={height} onChange={setHeight} />
          <Field icon={Scale} label="الوزن (كغم)" value={weight} onChange={setWeight} />
          <Field icon={Cake} label="العمر" value={age} onChange={setAge} />
        </div>

        {/* مستوى النشاط */}
        <div className="flex flex-col gap-2">
          <span style={{ fontFamily: "Almarai", fontSize: 12.5, color: C.muted, fontWeight: 700 }}>
            مستوى النشاط اليومي
          </span>
          <div className="flex flex-col gap-2">
            {ACTIVITY.map((a) => (
              <button
                key={a.id}
                onClick={() => setActivity(a.id)}
                className="rounded-xl px-3 py-2.5 text-right"
                style={{
                  background: activity === a.id ? "rgba(227,163,53,0.12)" : C.surface,
                  border: `1px solid ${activity === a.id ? C.gold : C.border}`,
                  color: activity === a.id ? C.goldSoft : C.text,
                  fontFamily: "Almarai",
                  fontSize: 13,
                  fontWeight: activity === a.id ? 700 : 400,
                }}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* الهدف */}
        <div className="flex flex-col gap-2">
          <span style={{ fontFamily: "Almarai", fontSize: 12.5, color: C.muted, fontWeight: 700 }}>
            هدفك الرياضي
          </span>
          <div className="flex gap-2">
            {GOALS.map((g) => (
              <button
                key={g.id}
                onClick={() => setGoal(g.id)}
                className="flex-1 rounded-xl py-2.5 flex flex-col items-center gap-1"
                style={{
                  background: goal === g.id ? C.teal : C.surface,
                  border: `1px solid ${goal === g.id ? C.teal : C.border}`,
                  color: goal === g.id ? "#06201C" : C.text,
                }}
              >
                <g.icon size={16} />
                <span style={{ fontFamily: "Almarai", fontSize: 10.5, fontWeight: 700 }}>
                  {g.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-5 pb-6 pt-2">
        <button
          disabled={!valid}
          onClick={() =>
            onSubmit({
              gender,
              height: +height,
              weight: +weight,
              age: +age,
              activity,
              goal,
            })
          }
          className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2"
          style={{
            background: valid ? C.gold : C.surface2,
            color: valid ? "#1A1305" : C.mutedDim,
            fontFamily: "Tajawal",
            fontWeight: 800,
            fontSize: 15,
            opacity: valid ? 1 : 0.6,
          }}
        >
          احسب نتائجي
          <ChevronLeft size={18} />
        </button>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, value, onChange }) {
  return (
    <div
      className="rounded-xl px-2.5 py-2 flex flex-col gap-1"
      style={{ background: C.surface, border: `1px solid ${C.border}` }}
    >
      <div className="flex items-center gap-1" style={{ color: C.gold }}>
        <Icon size={12} />
        <span style={{ fontFamily: "Almarai", fontSize: 9.5, color: C.muted }}>{label}</span>
      </div>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent outline-none w-full"
        style={{ fontFamily: "Tajawal", fontWeight: 800, fontSize: 17, color: C.text }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  شاشة النتائج                                                       */
/* ------------------------------------------------------------------ */
function Dashboard({ data, results }) {
  const { bmi, ideal, bmr, tdee, target, mac } = results;
  const diff =
    data.weight > ideal.max
      ? { text: `تحتاج تخسر ${(data.weight - ideal.max).toFixed(1)} كغم`, color: C.orange }
      : data.weight < ideal.min
      ? { text: `تحتاج تكسب ${(ideal.min - data.weight).toFixed(1)} كغم`, color: C.teal }
      : { text: "وزنك ضمن المدى المثالي", color: C.green };

  return (
    <div className="flex flex-col gap-5 px-5 pt-6 pb-6">
      <div>
        <div style={{ fontFamily: "Tajawal", fontWeight: 900, fontSize: 20, color: C.text }}>
          لوحة القياس
        </div>
        <div style={{ fontFamily: "Almarai", fontSize: 12, color: C.muted, marginTop: 2 }}>
          {data.gender === "male" ? "رجال" : "نساء"} · {data.age} سنة · {data.height} سم
        </div>
      </div>

      <div
        className="rounded-3xl py-5 flex flex-col items-center"
        style={{ background: C.surface, border: `1px solid ${C.border}` }}
      >
        <BMIGauge bmi={bmi} />
        <div
          className="mt-3 px-4 py-1.5 rounded-full"
          style={{ background: "rgba(255,255,255,0.04)" }}
        >
          <span style={{ fontFamily: "Almarai", fontSize: 12.5, fontWeight: 700, color: diff.color }}>
            {diff.text}
          </span>
        </div>
        <div style={{ fontFamily: "Almarai", fontSize: 11, color: C.mutedDim, marginTop: 6 }}>
          المدى المثالي: {ideal.min.toFixed(0)} - {ideal.max.toFixed(0)} كغم
        </div>
      </div>

      <div className="flex gap-2.5">
        <StatCard icon={Flame} label="الأيض الأساسي BMR" value={Math.round(bmr)} unit="سعرة" accent={C.orange} />
        <StatCard icon={TrendingUp} label="حرق يومي TDEE" value={Math.round(tdee)} unit="سعرة" accent={C.teal} />
      </div>

      <div
        className="rounded-2xl p-4 flex flex-col gap-1"
        style={{ background: "linear-gradient(135deg,#2A2010,#1B2622)", border: `1px solid ${C.gold}44` }}
      >
        <div className="flex items-center justify-between">
          <span style={{ fontFamily: "Almarai", fontSize: 12.5, color: C.goldSoft, fontWeight: 700 }}>
            احتياجك اليومي حسب هدفك
          </span>
          <Sparkles size={15} color={C.gold} />
        </div>
        <div style={{ fontFamily: "Tajawal", fontWeight: 900, fontSize: 32, color: C.text }}>
          {Math.round(target)}
          <span style={{ fontFamily: "Almarai", fontSize: 13, color: C.muted, marginRight: 6 }}>
            سعرة / يوم
          </span>
        </div>
      </div>

      <div
        className="rounded-2xl p-4 flex flex-col gap-3.5"
        style={{ background: C.surface, border: `1px solid ${C.border}` }}
      >
        <span style={{ fontFamily: "Tajawal", fontSize: 14, fontWeight: 800, color: C.text }}>
          توزيع الماكروز
        </span>
        <MacroBar label="بروتين" grams={mac.protein} calPerGram={4} totalCal={target} color={C.teal} />
        <MacroBar label="كربوهيدرات" grams={mac.carbs} calPerGram={4} totalCal={target} color={C.gold} />
        <MacroBar label="دهون" grams={mac.fat} calPerGram={9} totalCal={target} color={C.orange} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  شاشة التمارين                                                      */
/* ------------------------------------------------------------------ */
function ExercisesScreen({ data }) {
  const list = EXERCISES[data.goal] || EXERCISES.maintain;
  const genderTag = data.gender === "male" ? "للرجال" : "للنساء";

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      <div>
        <div style={{ fontFamily: "Tajawal", fontWeight: 900, fontSize: 20, color: C.text }}>
          خطة تمارينك
        </div>
        <div style={{ fontFamily: "Almarai", fontSize: 12, color: C.muted, marginTop: 2 }}>
          مقترحة حسب هدفك: {GOALS.find((g) => g.id === data.goal)?.label}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {list.map((ex, i) => (
          <a
            key={i}
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
              ex.q + " " + genderTag
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl p-3.5 flex items-center gap-3"
            style={{ background: C.surface, border: `1px solid ${C.border}` }}
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "rgba(227,163,53,0.13)" }}
            >
              <Play size={16} color={C.gold} fill={C.gold} />
            </div>
            <div className="flex-1 text-right">
              <div style={{ fontFamily: "Tajawal", fontWeight: 700, fontSize: 14, color: C.text }}>
                {ex.title}
              </div>
              <div style={{ fontFamily: "Almarai", fontSize: 11, color: C.mutedDim, marginTop: 2 }}>
                مقاطع فيديو على يوتيوب
              </div>
            </div>
            <ChevronLeft size={18} color={C.mutedDim} />
          </a>
        ))}
      </div>

      <div
        className="rounded-2xl p-3.5 mt-1"
        style={{ background: "rgba(47,189,174,0.08)", border: `1px solid ${C.teal}44` }}
      >
        <span style={{ fontFamily: "Almarai", fontSize: 11.5, color: C.teal }}>
          تفتح الروابط نتائج بحث يوتيوب مباشرة — اختر المقطع الأنسب لمستواك.
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  شاشة التذكيرات                                                     */
/* ------------------------------------------------------------------ */
function RemindersScreen({ reminders, setReminders }) {
  const toggle = (id) =>
    setReminders((r) => r.map((x) => (x.id === id ? { ...x, on: !x.on } : x)));
  const setTime = (id, time) =>
    setReminders((r) => r.map((x) => (x.id === id ? { ...x, time } : x)));

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      <div>
        <div style={{ fontFamily: "Tajawal", fontWeight: 900, fontSize: 20, color: C.text }}>
          تذكيراتك اليومية
        </div>
        <div style={{ fontFamily: "Almarai", fontSize: 12, color: C.muted, marginTop: 2 }}>
          فعّل ما يساعدك تلتزم بخطتك
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {reminders.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl p-3.5 flex items-center gap-3"
            style={{ background: C.surface, border: `1px solid ${C.border}` }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: r.on ? "rgba(227,163,53,0.15)" : C.surface2 }}
            >
              <r.icon size={16} color={r.on ? C.gold : C.mutedDim} />
            </div>
            <div className="flex-1">
              <div style={{ fontFamily: "Tajawal", fontWeight: 700, fontSize: 13.5, color: C.text }}>
                {r.label}
              </div>
              <input
                type="time"
                value={r.time}
                onChange={(e) => setTime(r.id, e.target.value)}
                className="bg-transparent outline-none mt-0.5"
                style={{ fontFamily: "Almarai", fontSize: 11.5, color: C.muted }}
              />
            </div>
            <button
              onClick={() => toggle(r.id)}
              className="w-11 h-6 rounded-full relative shrink-0"
              style={{ background: r.on ? C.gold : C.surface2, transition: "background .2s" }}
            >
              <span
                className="absolute top-0.5 w-5 h-5 rounded-full"
                style={{
                  background: "#fff",
                  right: r.on ? 2 : 22,
                  transition: "right .2s",
                }}
              />
            </button>
          </div>
        ))}
      </div>

      <div
        className="rounded-2xl p-3.5 flex items-center gap-2.5"
        style={{ background: C.surface2 }}
      >
        <BellRing size={15} color={C.muted} />
        <span style={{ fontFamily: "Almarai", fontSize: 11, color: C.muted }}>
          هذه تذكيرات داخل التطبيق فقط، مو إشعارات push على قفل الشاشة.
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  شاشة الاشتراك                                                       */
/* ------------------------------------------------------------------ */
function SubscriptionScreen() {
  const [showModal, setShowModal] = useState(false);

  const features = [
    "خطط تمارين مخصصة أسبوعياً",
    "تتبع الوزن والتقدم بمخططات",
    "تحديث الاحتياج السعري تلقائياً",
    "مكتبة تمارين موسّعة بالفيديو",
    "بدون إعلانات",
  ];

  return (
    <div className="flex flex-col gap-4 px-5 pt-6 pb-6">
      <div>
        <div style={{ fontFamily: "Tajawal", fontWeight: 900, fontSize: 20, color: C.text }}>
          العضوية المميزة
        </div>
        <div style={{ fontFamily: "Almarai", fontSize: 12, color: C.muted, marginTop: 2 }}>
          اشتراك رمزي يفتح لك كامل الأدوات
        </div>
      </div>

      <div
        className="rounded-3xl p-5 flex flex-col gap-4"
        style={{
          background: "linear-gradient(150deg,#2A2010 0%,#1B2622 70%)",
          border: `1px solid ${C.gold}55`,
        }}
      >
        <div className="flex items-center justify-between">
          <Crown size={22} color={C.gold} />
          <span
            className="px-2.5 py-1 rounded-full"
            style={{ background: "rgba(227,163,53,0.15)", fontFamily: "Almarai", fontSize: 10, color: C.goldSoft }}
          >
            الأكثر اختياراً
          </span>
        </div>
        <div>
          <span style={{ fontFamily: "Tajawal", fontWeight: 900, fontSize: 34, color: C.text }}>
            7.99
          </span>
          <span style={{ fontFamily: "Almarai", fontSize: 13, color: C.muted, marginRight: 6 }}>
            ريال / شهرياً
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {features.map((f, i) => (
            <div key={i} className="flex items-center gap-2">
              <CheckCircle2 size={14} color={C.gold} />
              <span style={{ fontFamily: "Almarai", fontSize: 12.5, color: C.text }}>{f}</span>
            </div>
          ))}
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="w-full rounded-xl py-3 mt-1"
          style={{ background: C.gold, color: "#1A1305", fontFamily: "Tajawal", fontWeight: 800, fontSize: 14 }}
        >
          ابدأ الاشتراك
        </button>
      </div>

      <div style={{ fontFamily: "Almarai", fontSize: 10.5, color: C.mutedDim, textAlign: "center" }}>
        يمكن الإلغاء في أي وقت. الأسعار تجريبية للعرض.
      </div>

      {showModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 px-6"
          style={{ background: "rgba(0,0,0,0.6)" }}
          onClick={() => setShowModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rounded-2xl p-5 w-full max-w-xs flex flex-col gap-3"
            style={{ background: C.surface, border: `1px solid ${C.border}` }}
          >
            <div className="flex items-center justify-between">
              <span style={{ fontFamily: "Tajawal", fontWeight: 800, fontSize: 15, color: C.text }}>
                بوابة الدفع
              </span>
              <button onClick={() => setShowModal(false)}>
                <X size={18} color={C.muted} />
              </button>
            </div>
            <p style={{ fontFamily: "Almarai", fontSize: 12.5, color: C.muted, lineHeight: 1.7 }}>
              هذه واجهة تجريبية للعرض فقط — ربط بوابة دفع فعلية (مدى، Apple Pay، إلخ) يحتاج ربط
              حساب تاجر وسيرفر خلفي حقيقي.
            </p>
            <button
              onClick={() => setShowModal(false)}
              className="w-full rounded-xl py-2.5 mt-1"
              style={{ background: C.gold, color: "#1A1305", fontFamily: "Tajawal", fontWeight: 700, fontSize: 13 }}
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  التطبيق الرئيسي                                                    */
/* ------------------------------------------------------------------ */
export default function FitnessApp() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONTS_LINK;
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  const [phase, setPhase] = useState("onboarding");
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("dashboard");
  const [reminders, setReminders] = useState(REMINDERS_DEFAULT);

  const results = useMemo(() => {
    if (!data) return null;
    const bmi = calcBMI(data.weight, data.height);
    const ideal = idealWeightRange(data.height);
    const bmr = calcBMR(data.gender, data.weight, data.height, data.age);
    const activityMult = ACTIVITY.find((a) => a.id === data.activity).mult;
    const tdee = bmr * activityMult;
    const target = goalAdjust(tdee, data.goal);
    const mac = macros(target);
    return { bmi, ideal, bmr, tdee, target, mac };
  }, [data]);

  const NAV = [
    { id: "dashboard", label: "النتائج", icon: Home },
    { id: "exercises", label: "التمارين", icon: Dumbbell },
    { id: "reminders", label: "التذكيرات", icon: Bell },
    { id: "subscription", label: "العضوية", icon: Crown },
  ];

  return (
    <div
      className="w-full min-h-screen flex items-center justify-center py-8"
      style={{ background: C.bgGrad }}
      dir="rtl"
    >
      {/* هيكل الهاتف */}
      <div
        className="relative overflow-hidden flex flex-col"
        style={{
          width: 390,
          height: 800,
          maxWidth: "94vw",
          maxHeight: "92vh",
          background: C.bg,
          borderRadius: 44,
          border: "10px solid #050A08",
          boxShadow: "0 30px 70px rgba(0,0,0,0.6)",
        }}
      >
        {/* الشريط العلوي */}
        <div className="flex items-center justify-between px-7 pt-3 pb-1 shrink-0">
          <span style={{ fontFamily: "Tajawal", fontSize: 12, color: C.text, fontWeight: 700 }}>
            9:41
          </span>
          <div
            className="absolute left-1/2 top-2.5"
            style={{
              transform: "translateX(-50%)",
              width: 90,
              height: 22,
              background: "#050A08",
              borderRadius: 14,
            }}
          />
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-2.5 rounded-sm" style={{ background: C.muted }} />
          </div>
        </div>

        {/* المحتوى */}
        <div className="flex-1 overflow-y-auto" style={{ fontFamily: "Almarai" }}>
          {phase === "onboarding" && (
            <Onboarding
              onSubmit={(d) => {
                setData(d);
                setPhase("app");
              }}
            />
          )}
          {phase === "app" && data && results && (
            <>
              {tab === "dashboard" && <Dashboard data={data} results={results} />}
              {tab === "exercises" && <ExercisesScreen data={data} />}
              {tab === "reminders" && (
                <RemindersScreen reminders={reminders} setReminders={setReminders} />
              )}
              {tab === "subscription" && <SubscriptionScreen />}
            </>
          )}
        </div>

        {/* شريط التنقل السفلي */}
        {phase === "app" && (
          <div
            className="flex items-stretch shrink-0 px-2 pt-1.5"
            style={{
              background: C.surface,
              borderTop: `1px solid ${C.border}`,
              paddingBottom: "env(safe-area-inset-bottom, 10px)",
            }}
          >
            {NAV.map((n) => {
              const active = tab === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className="flex-1 flex flex-col items-center gap-1 py-1.5"
                >
                  <n.icon size={19} color={active ? C.gold : C.mutedDim} />
                  <span
                    style={{
                      fontFamily: "Almarai",
                      fontSize: 9.5,
                      color: active ? C.gold : C.mutedDim,
                      fontWeight: active ? 700 : 400,
                    }}
                  >
                    {n.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
