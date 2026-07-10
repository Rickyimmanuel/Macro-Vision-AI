"use client";

import React, { useState } from "react";
import { useApp, MealLog } from "../context/AppContext";

export const NutrientReport: React.FC = () => {
  const { selectedMeal, addLog, setCurrentTab } = useApp();
  const [isLogged, setIsLogged] = useState(false);
  const [loggingState, setLoggingState] = useState<"idle" | "saving" | "success">("idle");

  if (!selectedMeal) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-outline-variant/30 max-w-xl mx-auto my-12 shadow-sm animate-fade-in">
        <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">
          search_off
        </span>
        <p className="text-sm font-semibold text-on-surface-variant">No Meal Selected</p>
        <p className="text-xs text-on-surface-variant/70 mt-1 mb-4">
          Select a meal from history or scan a new one to view details.
        </p>
        <button
          onClick={() => setCurrentTab("dashboard")}
          className="bg-primary text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-primary-container cursor-pointer"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  // Calculate macro sums
  const protein = selectedMeal.items.reduce((sum, item) => sum + item.proteinGrams, 0);
  const carbs = selectedMeal.items.reduce((sum, item) => sum + item.carbGrams, 0);
  const fats = selectedMeal.items.reduce((sum, item) => sum + item.fatGrams, 0);
  const totalMacros = protein + carbs + fats || 1;

  const proteinPct = Math.round((protein / totalMacros) * 100);
  const carbsPct = Math.round((carbs / totalMacros) * 100);
  const fatsPct = Math.round((fats / totalMacros) * 100);

  // SVG parameters
  const radius = 15.915;
  const circumference = 2 * Math.PI * radius; // ~100

  // Calculate stroke dash arrays
  const proteinDash = `${proteinPct} ${100 - proteinPct}`;
  const carbsDash = `${carbsPct} ${100 - carbsPct}`;
  const fatsDash = `${fatsPct} ${100 - fatsPct}`;

  // Offsets (starting from top/right)
  const proteinOffset = 25; // start at top (90 deg)
  const carbsOffset = 105 - proteinPct;
  const fatsOffset = 180 - proteinPct - carbsPct;

  const handleSaveToHistory = () => {
    setLoggingState("saving");
    setTimeout(() => {
      setLoggingState("success");
      setTimeout(() => {
        setLoggingState("idle");
        setIsLogged(true);
        setCurrentTab("dashboard");
      }, 1500);
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in pb-12">
      {/* Back button */}
      <div className="lg:col-span-12 flex items-center">
        <button
          onClick={() => setCurrentTab("dashboard")}
          className="flex items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm font-bold">arrow_back</span>
          Back to Dashboard
        </button>
      </div>

      {/* Left Column (Overview & Spice Intelligence) */}
      <section className="lg:col-span-4 space-y-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-outline-variant/10 space-y-4">
          <div className="relative w-full h-64 rounded-2xl overflow-hidden shadow-inner">
            <img
              className="w-full h-full object-cover"
              src={selectedMeal.imageSrc}
              alt={selectedMeal.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-4">
              <div>
                <h1 className="text-lg font-headline font-bold text-white mb-0.5">
                  {selectedMeal.title}
                </h1>
                <p className="text-[10px] text-white/80 font-semibold uppercase tracking-wider">
                  Scanned with High Accuracy
                </p>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center py-2.5 border-b border-surface-container">
            <span className="text-xs font-semibold text-on-surface-variant">Total Calories</span>
            <span className="text-lg font-bold text-primary font-headline">
              {selectedMeal.kcal} kcal
            </span>
          </div>
          <div className="flex justify-between items-center py-2.5 border-b border-surface-container">
            <span className="text-xs font-semibold text-on-surface-variant">Estimated Weight</span>
            <span className="text-lg font-bold text-on-surface font-headline">
              {selectedMeal.weightGrams}g
            </span>
          </div>
          <button
            onClick={handleSaveToHistory}
            className={`w-full py-3.5 font-bold rounded-xl active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer text-xs ${
              loggingState === "success"
                ? "bg-primary-container text-white"
                : "bg-secondary-container hover:bg-secondary text-white shadow-md"
            }`}
          >
            {loggingState === "saving" ? (
              <>
                <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                Saving...
              </>
            ) : loggingState === "success" ? (
              <>
                <span className="material-symbols-outlined text-sm font-bold">check_circle</span>
                Success!
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">add_task</span>
                Log to History
              </>
            )}
          </button>
        </div>

        {/* Indian Spice intelligence card */}
        <div className="bg-primary-container/10 p-6 rounded-3xl border border-primary-container/20 space-y-4">
          <h3 className="text-sm font-headline font-bold text-primary flex items-center gap-1.5">
            <span className="material-symbols-outlined text-lg">health_and_safety</span>
            Spice Intelligence
          </h3>
          <div className="space-y-4">
            <div className="flex gap-3 items-start">
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
                <span className="material-symbols-outlined text-secondary text-lg">flare</span>
              </div>
              <div>
                <p className="text-xs font-bold text-secondary">Anti-inflammatory Boost</p>
                <p className="text-[11px] text-on-surface-variant mt-0.5 leading-relaxed">
                  Curcumin from Turmeric significantly reduces cellular inflammation markers.
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
                <span className="material-symbols-outlined text-primary text-lg">
                  local_fire_department
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-primary">Metabolism Spike</p>
                <p className="text-[11px] text-on-surface-variant mt-0.5 leading-relaxed">
                  Cumin and Black Pepper blend found to increase digestive enzyme activity by 12%.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Right Column (Detailed macro donut & micro lists) */}
      <section className="lg:col-span-8 space-y-6">
        {/* Macros Breakdown Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-outline-variant/15 flex flex-col sm:flex-row items-center gap-6">
            {/* Interactive SVG Pie/Donut Chart */}
            <div className="relative w-40 h-40 shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" fill="transparent" r={radius} stroke="#e5eeff" strokeWidth="4"></circle>
                {/* Protein */}
                <circle
                  cx="18"
                  cy="18"
                  fill="transparent"
                  r={radius}
                  stroke="#10B981"
                  strokeDasharray={`${proteinPct} ${100 - proteinPct}`}
                  strokeDashoffset={proteinOffset}
                  strokeWidth="4"
                ></circle>
                {/* Carbs */}
                <circle
                  cx="18"
                  cy="18"
                  fill="transparent"
                  r={radius}
                  stroke="#F97316"
                  strokeDasharray={`${carbsPct} ${100 - carbsPct}`}
                  strokeDashoffset={carbsOffset}
                  strokeWidth="4"
                ></circle>
                {/* Fats */}
                <circle
                  cx="18"
                  cy="18"
                  fill="transparent"
                  r={radius}
                  stroke="#0ea5e9"
                  strokeDasharray={`${fatsPct} ${100 - fatsPct}`}
                  strokeDashoffset={fatsOffset}
                  strokeWidth="4"
                ></circle>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-headline font-bold text-sm text-on-surface">Macros</span>
              </div>
            </div>

            {/* Labels */}
            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary-container"></div>
                  <span className="text-xs font-semibold text-on-surface">Protein</span>
                </div>
                <span className="font-mono text-xs font-bold text-on-surface">
                  {protein}g ({proteinPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-secondary-container"></div>
                  <span className="text-xs font-semibold text-on-surface">Carbs</span>
                </div>
                <span className="font-mono text-xs font-bold text-on-surface">
                  {carbs}g ({carbsPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-tertiary-container"></div>
                  <span className="text-xs font-semibold text-on-surface">Fats</span>
                </div>
                <span className="font-mono text-xs font-bold text-on-surface">
                  {fats}g ({fatsPct}%)
                </span>
              </div>
            </div>
          </div>

          {/* Calorie goal progress info */}
          <div className="bg-inverse-surface text-white p-6 rounded-3xl shadow-sm flex flex-col justify-center text-center">
            <p className="text-xs font-semibold opacity-85 mb-1">Total Calorie Value</p>
            <p className="text-4xl font-headline font-bold mb-2">{selectedMeal.kcal}</p>
            <p className="text-xs opacity-75 leading-relaxed">
              Provides estimated energy for workout replenishment.
            </p>
          </div>
        </div>

        {/* Micronutrients Progress Bars */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-outline-variant/15">
          <h3 className="text-base font-headline font-bold mb-6 flex justify-between items-center">
            <span>Micronutrient Profile</span>
            <span className="text-xs text-on-surface-variant font-medium">Daily Value %</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {/* Vitamins column */}
            <div className="space-y-4">
              <p className="text-xs font-bold tracking-widest text-primary uppercase mb-2">Vitamins</p>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Vitamin A</span>
                  <span className="font-mono font-bold">{selectedMeal.micronutrients.vitaminA}%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-container rounded-full"
                    style={{ width: `${Math.min(100, selectedMeal.micronutrients.vitaminA)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Vitamin C</span>
                  <span className="font-mono font-bold">{selectedMeal.micronutrients.vitaminC}%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-container rounded-full"
                    style={{ width: `${Math.min(100, selectedMeal.micronutrients.vitaminC)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Vitamin D</span>
                  <span className="font-mono font-bold">{selectedMeal.micronutrients.vitaminD}%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-container rounded-full"
                    style={{ width: `${Math.min(100, selectedMeal.micronutrients.vitaminD)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Vitamin B12</span>
                  <span className="font-mono font-bold">{selectedMeal.micronutrients.vitaminB12}%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-container rounded-full"
                    style={{ width: `${Math.min(100, selectedMeal.micronutrients.vitaminB12)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Minerals column */}
            <div className="space-y-4">
              <p className="text-xs font-bold tracking-widest text-secondary uppercase mb-2">Minerals</p>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Iron</span>
                  <span className="font-mono font-bold">{selectedMeal.micronutrients.iron}%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-secondary-container rounded-full"
                    style={{ width: `${Math.min(100, selectedMeal.micronutrients.iron)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Zinc</span>
                  <span className="font-mono font-bold">{selectedMeal.micronutrients.zinc}%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-secondary-container rounded-full"
                    style={{ width: `${Math.min(100, selectedMeal.micronutrients.zinc)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Magnesium</span>
                  <span className="font-mono font-bold">{selectedMeal.micronutrients.magnesium}%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-secondary-container rounded-full"
                    style={{ width: `${Math.min(100, selectedMeal.micronutrients.magnesium)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Potassium</span>
                  <span className="font-mono font-bold">{selectedMeal.micronutrients.potassium}%</span>
                </div>
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-secondary-container rounded-full"
                    style={{ width: `${Math.min(100, selectedMeal.micronutrients.potassium)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Health Recovery insights */}
        <div className="bg-surface-container-low p-6 rounded-3xl border border-primary/5 flex gap-5 items-center">
          <div className="hidden md:block shrink-0">
            <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
              stars
            </span>
          </div>
          <div>
            <h4 className="text-sm font-headline font-bold text-on-surface mb-0.5">
              Perfect Recovery Meal
            </h4>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {selectedMeal.insight}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
