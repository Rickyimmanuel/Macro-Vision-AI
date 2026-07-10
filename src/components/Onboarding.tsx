"use client";

import React, { useState } from "react";
import { useApp } from "../context/AppContext";

export const Onboarding: React.FC = () => {
  const { setProfile, setCurrentTab } = useApp();
  const [step, setStep] = useState(1);
  const [name, setName] = useState<string>("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [age, setAge] = useState<number | "">("");
  const [height, setHeight] = useState<number>(170);
  const [weight, setWeight] = useState<number>(70);
  const [activity, setActivity] = useState<number>(1.375); // Lightly active default
  const [goal, setGoal] = useState<"muscle_gain" | "maintenance" | "fat_loss">("maintenance");
  const [calculating, setCalculating] = useState(false);

  const stepTitles = [
    "Introduction",
    "Biological Profile",
    "Height Assessment",
    "Weight Assessment",
    "Activity Level",
    "Analyzing Data"
  ];

  const handleNext = () => {
    if (step === 2 && (!gender || !age || !name.trim())) {
      alert("Please enter your name, select gender, and enter age.");
      return;
    }

    if (step === 5) {
      setCalculating(true);
      setStep(6);
      setTimeout(() => {
        // Complete onboarding
        setProfile({
          name: name.trim() || (gender === "female" ? "Anjali" : "Arjun"),
          age: Number(age) || 28,
          weight: Number(weight) || 70,
          height: Number(height) || 170,
          gender: gender || "male",
          activityLevel: activity,
          targetGoal: goal,
          dailyCalorieTarget: 2000 // recalculated by setProfile
        });
        setCalculating(false);
      }, 2000);
      return;
    }

    setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const getProgressWidth = () => {
    return `${(step / 6) * 100}%`;
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-8">
      {/* Progress Indicator */}
      <div className="w-full mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-primary">Step {step} of 6</span>
          <span className="text-sm text-on-surface-variant font-medium">
            {stepTitles[step - 1]}
          </span>
        </div>
        <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-container transition-all duration-500 ease-out"
            style={{ width: getProgressWidth() }}
          ></div>
        </div>
      </div>

      {/* Steps */}
      <div className="relative">
        {/* Step 1: Intro */}
        {step === 1 && (
          <section className="glass-panel rounded-3xl p-6 md:p-8 shadow-sm flex flex-col">
            <div className="mb-6 h-48 w-full overflow-hidden rounded-2xl">
              <img
                className="w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBB76r9xHxiwxd8bwOqrT5-xd_bpBIhn4vU-szkin71_XgE1PhGiP75KduDDmfQGuejeb7tT0KK6UEK1IYsoSvc-PCJBO3yi77i8HiMEvnnnLtZSU6RVk8ICD5Qd0PeD9Zay1bgLnxjsTtip3D7zMOyR_NxRJO5Eer8MU3N6xYJ-4_6P32B-et4QG30Df7mMqN5wiqndUDKOtMkpkvyvq05X7cy9hVnr3vjWrDuuGVwyCvlth35WUiq"
                alt="Scale and apple"
              />
            </div>
            <h1 className="text-2xl md:text-3xl font-headline font-bold text-on-surface mb-4">
              Personalizing Your Journey
            </h1>
            <p className="text-base text-on-surface-variant mb-6 leading-relaxed">
              To provide the most accurate AI-powered macro tracking and nutritional guidance, we
              need to understand your unique physiology. This data allows MacroVision AI to calculate
              your Basal Metabolic Rate (BMR) and daily calorie targets with clinical precision.
            </p>
            <button
              onClick={handleNext}
              className="w-full bg-secondary-container hover:bg-secondary text-white font-semibold py-4 rounded-xl shadow-lg active:scale-95 transition-all cursor-pointer text-center"
            >
              Start Assessment
            </button>
          </section>
        )}

        {/* Step 2: Biological Info */}
        {step === 2 && (
          <section className="glass-panel rounded-3xl p-6 md:p-8 shadow-sm">
            <h2 className="text-2xl font-headline font-semibold text-on-surface mb-2">
              Biological Profile
            </h2>
            <p className="text-sm text-on-surface-variant mb-6">
              Your metabolism changes with age and biological markers.
            </p>
            <div className="space-y-6">
              <div>
                <label htmlFor="name" className="text-sm font-semibold text-on-surface block mb-2">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="e.g. Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-14 bg-surface-container-low rounded-xl border-0 focus:ring-2 focus:ring-primary-container font-medium px-4 text-on-surface mb-2"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-on-surface block mb-3">
                  Biological Sex
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setGender("male")}
                    className={`border-2 rounded-2xl py-4 flex flex-col items-center gap-2 transition-all bg-white cursor-pointer ${
                      gender === "male"
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-outline-variant text-on-surface-variant hover:border-primary"
                    }`}
                  >
                    <span className="material-symbols-outlined text-3xl">male</span>
                    <span className="text-sm font-semibold">Male</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender("female")}
                    className={`border-2 rounded-2xl py-4 flex flex-col items-center gap-2 transition-all bg-white cursor-pointer ${
                      gender === "female"
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-outline-variant text-on-surface-variant hover:border-primary"
                    }`}
                  >
                    <span className="material-symbols-outlined text-3xl">female</span>
                    <span className="text-sm font-semibold">Female</span>
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="age" className="text-sm font-semibold text-on-surface block mb-2">
                  Age
                </label>
                <input
                  id="age"
                  type="number"
                  placeholder="e.g. 28"
                  value={age}
                  onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full h-14 bg-surface-container-low rounded-xl border-0 focus:ring-2 focus:ring-primary-container font-medium px-4 text-on-surface"
                />
              </div>
            </div>
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleBack}
                className="w-1/3 bg-white border border-primary text-primary font-semibold py-4 rounded-xl hover:bg-surface-container-low transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                className="w-2/3 bg-secondary-container hover:bg-secondary text-white font-semibold py-4 rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Continue
              </button>
            </div>
          </section>
        )}

        {/* Step 3: Height */}
        {step === 3 && (
          <section className="glass-panel rounded-3xl p-6 md:p-8 shadow-sm">
            <h2 className="text-2xl font-headline font-semibold text-on-surface mb-2">
              What is your height?
            </h2>
            <p className="text-sm text-on-surface-variant mb-6">
              Accurate height is essential for calculating your Body Mass Index (BMI).
            </p>
            <div className="flex flex-col items-center gap-6 py-4">
              <div className="relative w-full">
                <input
                  type="range"
                  min="120"
                  max="220"
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full h-2 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between mt-2 text-on-surface-variant font-mono text-xs">
                  <span>120cm</span>
                  <span>170cm</span>
                  <span>220cm</span>
                </div>
              </div>
              <div className="text-center">
                <span className="text-5xl font-bold font-headline text-primary">{height}</span>
                <span className="text-2xl font-semibold text-on-surface-variant ml-1">cm</span>
              </div>
            </div>
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleBack}
                className="w-1/3 bg-white border border-primary text-primary font-semibold py-4 rounded-xl hover:bg-surface-container-low transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                className="w-2/3 bg-secondary-container hover:bg-secondary text-white font-semibold py-4 rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Continue
              </button>
            </div>
          </section>
        )}

        {/* Step 4: Weight */}
        {step === 4 && (
          <section className="glass-panel rounded-3xl p-6 md:p-8 shadow-sm">
            <h2 className="text-2xl font-headline font-semibold text-on-surface mb-2">
              What is your weight?
            </h2>
            <p className="text-sm text-on-surface-variant mb-6">
              Your current weight is the foundation for your daily protein intake.
            </p>
            <div className="bg-surface-container-low rounded-3xl p-6 border border-outline-variant/30 flex flex-col items-center">
              <div className="flex items-baseline gap-2 mb-6">
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-32 bg-transparent border-b-2 border-primary-container text-center text-5xl font-bold font-headline text-primary focus:outline-none focus:border-primary focus:ring-0"
                />
                <span className="text-2xl font-semibold text-on-surface-variant">kg</span>
              </div>
              <div className="w-full h-16 relative overflow-hidden flex items-center">
                <div className="w-full flex justify-between px-4">
                  <div className="w-1 h-8 bg-outline-variant"></div>
                  <div className="w-1 h-12 bg-outline-variant"></div>
                  <div className="w-1 h-8 bg-outline-variant"></div>
                  <div className="w-1 h-12 bg-outline-variant"></div>
                  <div className="w-1 h-8 bg-outline-variant"></div>
                  <div className="w-2 h-16 bg-primary rounded-full"></div>
                  <div className="w-1 h-8 bg-outline-variant"></div>
                  <div className="w-1 h-12 bg-outline-variant"></div>
                  <div className="w-1 h-8 bg-outline-variant"></div>
                  <div className="w-1 h-12 bg-outline-variant"></div>
                  <div className="w-1 h-8 bg-outline-variant"></div>
                </div>
              </div>
            </div>
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleBack}
                className="w-1/3 bg-white border border-primary text-primary font-semibold py-4 rounded-xl hover:bg-surface-container-low transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                className="w-2/3 bg-secondary-container hover:bg-secondary text-white font-semibold py-4 rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Continue
              </button>
            </div>
          </section>
        )}

        {/* Step 5: Activity Level */}
        {step === 5 && (
          <section className="glass-panel rounded-3xl p-6 md:p-8 shadow-sm">
            <h2 className="text-2xl font-headline font-semibold text-on-surface mb-2">
              How active are you?
            </h2>
            <p className="text-sm text-on-surface-variant mb-6">
              This determines your Total Daily Energy Expenditure (TDEE).
            </p>
            <div className="space-y-4">
              {[
                {
                  val: 1.2,
                  title: "Sedentary",
                  desc: "Desk job, little to no exercise",
                  icon: "airline_seat_recline_extra",
                },
                {
                  val: 1.375,
                  title: "Lightly Active",
                  desc: "Light exercise 1-3 days/week",
                  icon: "directions_walk",
                },
                {
                  val: 1.55,
                  title: "Moderately Active",
                  desc: "Intense exercise 3-5 days/week",
                  icon: "fitness_center",
                },
                {
                  val: 1.725,
                  title: "Very Active",
                  desc: "Hard exercise 6-7 days/week",
                  icon: "bolt",
                },
              ].map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setActivity(item.val)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-4 cursor-pointer ${
                    activity === item.val
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-outline-variant bg-white text-on-surface hover:border-primary-container"
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined">{item.icon}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-on-surface-variant">{item.desc}</p>
                  </div>
                </button>
              ))}

              <div className="pt-2">
                <label className="text-sm font-semibold text-on-surface block mb-2">
                  What is your primary weight goal?
                </label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as any)}
                  className="w-full h-14 px-4 bg-surface-container-low border-0 rounded-xl focus:ring-2 focus:ring-primary-container text-sm text-on-surface font-medium transition-all"
                >
                  <option value="maintenance">Weight Maintenance</option>
                  <option value="muscle_gain">Muscle Gain (Lean Bulk)</option>
                  <option value="fat_loss">Fat Loss (Cutting)</option>
                </select>
              </div>
            </div>
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleBack}
                className="w-1/3 bg-white border border-primary text-primary font-semibold py-4 rounded-xl hover:bg-surface-container-low transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                className="w-2/3 bg-secondary-container hover:bg-secondary text-white font-semibold py-4 rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Complete
              </button>
            </div>
          </section>
        )}

        {/* Step 6: Calculating Results Animation */}
        {step === 6 && (
          <section className="glass-panel rounded-3xl p-6 md:p-8 shadow-sm text-center">
            <div className="mb-6 relative inline-block">
              <div className="w-32 h-32 rounded-full bg-primary-container/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-6xl text-primary animate-pulse">
                  analytics
                </span>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-secondary-container p-2 rounded-full shadow-lg">
                <span className="material-symbols-outlined text-white font-bold">check</span>
              </div>
            </div>
            <h2 className="text-2xl font-headline font-bold text-on-surface mb-3">
              Analyzing Your Data
            </h2>
            <p className="text-sm text-on-surface-variant mb-8 leading-relaxed">
              Excellent work! Our AI is now crafting your personalized macronutrient plan based on
              your biological profile and activity level.
            </p>
            <div className="space-y-4 text-left mb-8">
              <div className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm border border-outline-variant/30">
                <span className="material-symbols-outlined text-primary-container">
                  psychology
                </span>
                <p className="text-sm font-semibold text-on-surface">
                  Personalized BMR calculation
                </p>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm border border-outline-variant/30">
                <span className="material-symbols-outlined text-primary-container">
                  restaurant
                </span>
                <p className="text-sm font-semibold text-on-surface">Custom Macro Ratios (P/C/F)</p>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm border border-outline-variant/30">
                <span className="material-symbols-outlined text-primary-container">
                  calendar_today
                </span>
                <p className="text-sm font-semibold text-on-surface">
                  Daily Caloric Target Identified
                </p>
              </div>
            </div>
            <button
              onClick={() => setCurrentTab("dashboard")}
              disabled={calculating}
              className="w-full bg-secondary-container hover:bg-secondary disabled:opacity-50 text-white font-semibold py-4 rounded-xl shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {calculating ? "Calculating..." : "View My Dashboard"}
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </section>
        )}
      </div>
    </div>
  );
};
