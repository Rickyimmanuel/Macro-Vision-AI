"use client";

import React, { useEffect, useState } from "react";
import { useApp, MealLog } from "../context/AppContext";

export const Dashboard: React.FC = () => {
  const { profile, logs, setCurrentTab, setSelectedMeal } = useApp();

  // Calculate remaining and consumed calories
  const consumedKcal = logs.reduce((sum, log) => sum + log.kcal, 0);
  const remainingKcal = Math.max(0, profile.dailyCalorieTarget - consumedKcal);

  // Calculate macro totals
  const totalProteinGrams = logs.reduce(
    (sum, log) => sum + log.items.reduce((iSum, item) => iSum + item.proteinGrams, 0),
    0
  );
  const totalCarbGrams = logs.reduce(
    (sum, log) => sum + log.items.reduce((iSum, item) => iSum + item.carbGrams, 0),
    0
  );
  const totalFatGrams = logs.reduce(
    (sum, log) => sum + log.items.reduce((iSum, item) => iSum + item.fatGrams, 0),
    0
  );

  // Set macro targets based on goal
  // Muscle Gain: 2.0g protein / kg bodyweight, Fat Loss: 2.2g protein / kg, Maintenance: 1.6g / kg
  let proteinTarget = Math.round(profile.weight * 1.6);
  if (profile.targetGoal === "muscle_gain") proteinTarget = Math.round(profile.weight * 2.0);
  if (profile.targetGoal === "fat_loss") proteinTarget = Math.round(profile.weight * 2.2);

  // Remaining macros can be simple targets for carbs (50% energy) and fats (30% energy)
  const carbTarget = Math.round((profile.dailyCalorieTarget * 0.5) / 4);
  const fatTarget = Math.round((profile.dailyCalorieTarget * 0.3) / 9);

  // Calculate percentages
  const proteinPercent = Math.min(100, Math.round((totalProteinGrams / proteinTarget) * 100)) || 0;
  const carbPercent = Math.min(100, Math.round((totalCarbGrams / carbTarget) * 100)) || 0;
  const fatPercent = Math.min(100, Math.round((totalFatGrams / fatTarget) * 100)) || 0;

  // Calculate progress ring stroke offsets
  const getOffset = (percent: number) => {
    const radius = 42;
    const circumference = radius * 2 * Math.PI;
    return circumference - (percent / 100) * circumference;
  };

  const handleMealClick = (meal: MealLog) => {
    setSelectedMeal(meal);
    setCurrentTab("report");
  };

  return (
    <section className="mb-12 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-headline font-bold text-on-surface">
            Namaste, {profile.name || (profile.gender === "male" ? "Arjun" : "Anjali")}
          </h1>
          <p className="text-sm text-on-surface-variant">
            Your health journey is looking vibrant today.
          </p>
        </div>
        <div className="hidden md:block">
          <div className="bg-surface-container-low px-4 py-2 rounded-xl border border-outline-variant/30">
            <span className="text-sm font-semibold text-primary">
              Daily Goal: {profile.dailyCalorieTarget.toLocaleString()} kcal
            </span>
          </div>
        </div>
      </div>

      {/* Bento Grid Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
        {/* Main Calorie Card */}
        <div className="md:col-span-8 bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-outline-variant/10 relative overflow-hidden flex flex-col justify-between">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-center md:text-left">
              <h2 className="text-xs font-bold tracking-wider text-on-surface-variant mb-1 uppercase">
                Calories Remaining
              </h2>
              <div className="text-4xl md:text-5xl font-bold font-headline text-on-surface">
                {remainingKcal.toLocaleString()}{" "}
                <span className="text-xl md:text-2xl font-normal text-on-surface-variant font-sans">
                  kcal
                </span>
              </div>
              <div className="mt-4 flex gap-2 items-center justify-center md:justify-start text-primary">
                <span className="material-symbols-outlined text-sm font-bold">trending_up</span>
                <span className="text-xs font-semibold">On track for your target goal</span>
              </div>
            </div>

            {/* Progress Rings Container */}
            <div className="flex gap-6 items-center">
              {/* Protein Ring */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" fill="transparent" r="42" stroke="#E2E8F0" strokeWidth="8"></circle>
                    <circle
                      className="progress-ring-circle"
                      cx="50"
                      cy="50"
                      fill="transparent"
                      r="42"
                      stroke="#10B981"
                      strokeDasharray="263.89"
                      strokeDashoffset={getOffset(proteinPercent)}
                      strokeLinecap="round"
                      strokeWidth="8"
                    ></circle>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-bold text-sm text-on-surface font-mono">
                    {proteinPercent}%
                  </div>
                </div>
                <span className="text-xs font-semibold text-on-surface-variant">Protein</span>
              </div>

              {/* Carbs Ring */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" fill="transparent" r="42" stroke="#E2E8F0" strokeWidth="8"></circle>
                    <circle
                      className="progress-ring-circle"
                      cx="50"
                      cy="50"
                      fill="transparent"
                      r="42"
                      stroke="#F97316"
                      strokeDasharray="263.89"
                      strokeDashoffset={getOffset(carbPercent)}
                      strokeLinecap="round"
                      strokeWidth="8"
                    ></circle>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-bold text-sm text-on-surface font-mono">
                    {carbPercent}%
                  </div>
                </div>
                <span className="text-xs font-semibold text-on-surface-variant">Carbs</span>
              </div>

              {/* Fats Ring */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" fill="transparent" r="42" stroke="#E2E8F0" strokeWidth="8"></circle>
                    <circle
                      className="progress-ring-circle"
                      cx="50"
                      cy="50"
                      fill="transparent"
                      r="42"
                      stroke="#006591"
                      strokeDasharray="263.89"
                      strokeDashoffset={getOffset(fatPercent)}
                      strokeLinecap="round"
                      strokeWidth="8"
                    ></circle>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-bold text-sm text-on-surface font-mono">
                    {fatPercent}%
                  </div>
                </div>
                <span className="text-xs font-semibold text-on-surface-variant">Fats</span>
              </div>
            </div>
          </div>
          {/* Decorative background blur */}
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
        </div>

        {/* Insight of the Day */}
        <div className="md:col-span-4 bg-tertiary-container rounded-3xl p-6 md:p-8 text-white shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined font-bold text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                lightbulb
              </span>
              <span className="text-[10px] font-bold tracking-widest uppercase">Insight of the Day</span>
            </div>
            <h3 className="text-xl font-headline font-bold mb-2">Protein Strategy</h3>
            <p className="text-sm opacity-90 leading-relaxed">
              Adding 20g of protein to your breakfast today will help stabilize your insulin levels
              through the afternoon slump.
            </p>
          </div>
          <button
            onClick={() => setCurrentTab("settings")}
            className="mt-6 flex items-center gap-2 text-xs font-bold hover:gap-3 transition-all cursor-pointer group w-fit"
          >
            Adjust Target Goal{" "}
            <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </button>
        </div>

        {/* Quick Upload Scanner CTA */}
        <div
          onClick={() => setCurrentTab("scanner")}
          className="md:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-outline-variant/10 flex flex-col items-center justify-center text-center gap-4 group cursor-pointer hover:border-primary-container hover:shadow-md transition-all duration-300"
        >
          <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center text-white shadow-[0_0_20px_rgba(249,115,22,0.3)] group-hover:scale-110 transition-transform duration-300">
            <span className="material-symbols-outlined text-3xl font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
              photo_camera
            </span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-on-surface">Quick Scan</h4>
            <p className="text-xs text-on-surface-variant mt-1">Analyze your meal in seconds</p>
          </div>
        </div>

        {/* Indian Cuisine Tips */}
        <div className="md:col-span-8 glass-card rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center">
          <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 shadow-sm">
            <img
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAjdsRx4olJIXMwGgSdusnQr3BwRp4O9_RhO8Ay8yHcnEcvCNcZaldmaMTOj3TRbT88eGBN7Ac7VYs9Ru56-snziYBMf-dwdK0aWHwQAlihO-SkNltubL70i1Etcym_E04NVrnneNoPazH0AQ7IwXfFWtLoyzX0ndvQ02XXWkaD3HjyER8un4r6MBQeBxbpHsPX0GLydDmK333PJHgiqJPl15NA3d5EPFcIoTEUySARTZHk-gBeswOr"
              alt="Indian Spices"
            />
          </div>
          <div className="flex-grow text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-1 mb-1">
              <span className="material-symbols-outlined text-secondary text-sm">restaurant</span>
              <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                Cuisine Focus: Indian
              </span>
            </div>
            <h3 className="text-lg font-headline font-bold text-on-surface mb-1">Mindful Masalas</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Switching from Creamy Paneer to Tawa Paneer can save you 150 calories while maintaining the
              same protein profile. Try adding a squeeze of lemon to enhance iron absorption from your dal.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Meal History */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-headline font-bold text-on-surface">Recent Meals</h2>
          <span className="text-xs text-primary font-semibold">Total {logs.length} logged</span>
        </div>

        {logs.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-outline-variant/10 shadow-sm">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">
              no_meals
            </span>
            <p className="text-sm font-semibold text-on-surface-variant">No meals logged yet</p>
            <p className="text-xs text-on-surface-variant/70 mt-1 mb-4">
              Upload a picture of your plate to start tracking calories.
            </p>
            <button
              onClick={() => setCurrentTab("scanner")}
              className="bg-primary text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-primary-container cursor-pointer"
            >
              Scan a Meal
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div
                key={log.id}
                onClick={() => handleMealClick(log)}
                className="bg-white rounded-2xl p-4 flex items-center justify-between border border-outline-variant/10 shadow-sm hover:shadow-md transition-shadow cursor-pointer duration-200"
              >
                <div className="flex gap-4 items-center">
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-surface-container shrink-0">
                    <img className="w-full h-full object-cover" src={log.imageSrc} alt={log.title} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-on-surface">{log.title}</h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {new Date(log.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      • {log.mealType}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono font-bold text-sm text-on-surface">{log.kcal} kcal</div>
                  <div className="text-[10px] text-primary font-bold uppercase tracking-wider mt-0.5">
                    {log.weightGrams}g
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
