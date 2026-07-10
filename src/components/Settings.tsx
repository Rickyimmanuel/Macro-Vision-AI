"use client";

import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { verifyGeminiApiKey } from "../services/gemini";

export const Settings: React.FC = () => {
  const { profile, setProfile, apiKey, setApiKey } = useApp();
  const [inputKey, setInputKey] = useState(apiKey);
  const [verifyState, setVerifyState] = useState<"idle" | "verifying" | "valid" | "invalid">("idle");
  const [name, setName] = useState(profile.name || "Alex Rivera");
  const [weight, setWeight] = useState(profile.weight);
  const [activity, setActivity] = useState(profile.activityLevel);
  const [goal, setGoal] = useState(profile.targetGoal);
  const [age, setAge] = useState(profile.age);
  const [height, setHeight] = useState(profile.height);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  const handleVerifyKey = async () => {
    const trimmed = (inputKey || "").trim();
    if (!trimmed) {
      setVerifyState("invalid");
      return;
    }

    setVerifyState("verifying");
    const isValid = await verifyGeminiApiKey(trimmed);
    if (isValid) {
      setVerifyState("valid");
      setApiKey(trimmed);
      setInputKey(trimmed);
    } else {
      setVerifyState("invalid");
    }
  };

  const handleUpdateProfile = () => {
    setProfile({
      name: name.trim() || "Alex Rivera",
      age: Number(age),
      weight: Number(weight),
      height: Number(height),
      gender: profile.gender || "male",
      activityLevel: Number(activity),
      targetGoal: goal,
      dailyCalorieTarget: profile.dailyCalorieTarget, // Context will recalculate
    });
    setUpdateSuccess(true);
    setTimeout(() => setUpdateSuccess(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="md:col-span-12">
        <h1 className="text-2xl md:text-3xl font-headline font-bold text-on-surface mb-1">
          Account Settings
        </h1>
        <p className="text-sm text-on-surface-variant max-w-2xl leading-relaxed">
          Manage your physical metrics, visual processing preferences, and secure API connections for
          enhanced AI food recognition.
        </p>
      </div>

      {/* Profile Management Card */}
      <div className="md:col-span-8 bg-white p-6 rounded-3xl shadow-sm border border-outline-variant/20 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-primary shrink-0">
            <img
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBb43sazlYl8xuYENOcI28tdKTd1OJhvWZTW8UdxCeD_Tjp_Khaqcsd5xh69Zrt23qXrvIjljC4f9xSPCHgkNe17XzH_wypzpri98aKwDT5oU-dZZUX2FSSY9QZCv78etAaCaMQAN9LjH3qhNojcLhgz7vH-Q9ow5uSLST1fatG7XSB4VxsrsiesG4UEZmYrlsCktOEPOL4unmRoYYYPNb4-LYc1ymwphzZNwzVjQME9_Tc1DEE4hz-"
              alt="User profile"
            />
          </div>
          <div>
            <h2 className="text-lg font-headline font-bold text-on-surface">{profile.name || "Alex Rivera"}</h2>
            <p className="text-xs font-bold text-primary">Pro Athlete Mode Active</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-12 px-4 bg-surface-container-low border-0 rounded-xl focus:ring-2 focus:ring-primary-container text-sm font-semibold transition-all text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-2">
                Current Weight (kg)
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full h-12 px-4 bg-surface-container-low border-0 rounded-xl focus:ring-2 focus:ring-primary-container text-sm font-semibold transition-all text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-2">
                Target Goal
              </label>
              <select
                value={goal}
                onChange={(e: any) => setGoal(e.target.value)}
                className="w-full h-12 px-4 bg-surface-container-low border-0 rounded-xl focus:ring-2 focus:ring-primary-container text-xs font-semibold transition-all text-on-surface"
              >
                <option value="muscle_gain">Muscle Gain (Lean Bulk)</option>
                <option value="maintenance">Weight Maintenance</option>
                <option value="fat_loss">Fat Loss (Cutting)</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant mb-2">
                Activity Level
              </label>
              <select
                value={activity}
                onChange={(e) => setActivity(Number(e.target.value))}
                className="w-full h-12 px-4 bg-surface-container-low border-0 rounded-xl focus:ring-2 focus:ring-primary-container text-xs font-semibold transition-all text-on-surface"
              >
                <option value={1.2}>Sedentary (desk job, no exercise)</option>
                <option value={1.375}>Lightly Active (exercise 1-3 days)</option>
                <option value={1.55}>Moderately Active (exercise 3-5 days)</option>
                <option value={1.725}>Very Active (exercise 6-7 days)</option>
              </select>
            </div>
            <div className="pt-6">
              <button
                onClick={handleUpdateProfile}
                className="w-full h-12 bg-primary hover:bg-primary-container text-white font-bold rounded-xl shadow-md active:scale-98 transition-all cursor-pointer text-xs flex items-center justify-center gap-1.5"
              >
                {updateSuccess ? (
                  <>
                    <span className="material-symbols-outlined text-sm font-bold">check_circle</span>
                    Metrics Updated
                  </>
                ) : (
                  "Update Metrics"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Goal Rings Card */}
      <div className="md:col-span-4 bg-white p-6 rounded-3xl shadow-sm border border-outline-variant/20 flex flex-col justify-between">
        <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-4">
          Daily Goal Progress
        </h3>
        <div className="relative flex items-center justify-center py-2">
          <svg className="w-28 h-28 transform -rotate-90">
            <circle
              className="text-surface-container-high"
              cx="56"
              cy="56"
              fill="transparent"
              r="46"
              stroke="currentColor"
              strokeWidth="10"
            ></circle>
            <circle
              className="text-primary-container"
              cx="56"
              cy="56"
              fill="transparent"
              r="46"
              stroke="currentColor"
              strokeDasharray="289"
              strokeDashoffset="72"
              strokeLinecap="round"
              strokeWidth="10"
            ></circle>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-headline font-bold text-on-surface">75%</span>
            <span className="text-[9px] text-on-surface-variant font-bold uppercase tracking-wider">
              Target
            </span>
          </div>
        </div>
        <div className="mt-4 space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-on-surface-variant">Calorie Target</span>
            <span className="font-bold text-primary">{profile.dailyCalorieTarget} kcal</span>
          </div>
          <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: "75%" }}></div>
          </div>
        </div>
      </div>

      {/* API Configuration Card */}
      <div className="md:col-span-12 glass-card p-6 md:p-8 rounded-3xl border border-white/40 mt-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl flex-grow">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-secondary text-2xl font-bold">key</span>
              <h2 className="text-xl font-headline font-bold text-on-surface">Bring Your Own Key</h2>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed mb-4">
              Enhance your MacroVision experience with Gemini Pro Vision integration. Use your own
              Google Cloud API key for higher rate limits and specialized model tuning.
            </p>
            <div className="relative">
              <input
                id="api-key"
                type="password"
                placeholder="Enter Gemini API Key..."
                value={inputKey}
                onChange={(e) => {
                  setInputKey(e.target.value);
                  setVerifyState("idle");
                }}
                className="w-full h-12 pl-12 pr-4 bg-white/50 border border-outline-variant rounded-xl focus:ring-2 focus:ring-secondary-container transition-all text-sm font-semibold text-on-surface"
              />
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">
                security
              </span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                onClick={handleVerifyKey}
                disabled={verifyState === "verifying"}
                className="px-6 h-12 bg-secondary hover:bg-secondary-container disabled:opacity-50 text-white font-bold rounded-xl shadow-md active:scale-95 transition-all cursor-pointer text-xs flex items-center justify-center gap-2"
              >
                {verifyState === "verifying" ? (
                  <>
                    <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
                    Verifying...
                  </>
                ) : (
                  "Verify Key"
                )}
              </button>

              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    verifyState === "valid"
                      ? "bg-primary-container animate-pulse"
                      : verifyState === "invalid"
                      ? "bg-error"
                      : apiKey
                      ? "bg-primary-container"
                      : "bg-outline-variant"
                  }`}
                ></span>
                <span className="text-xs font-semibold text-on-surface-variant">
                  Status:{" "}
                  {verifyState === "valid"
                    ? "Key Verified • Connected"
                    : verifyState === "invalid"
                    ? "Verification Failed"
                    : apiKey
                    ? "Key Verified"
                    : "Not Configured"}
                </span>
              </div>
            </div>
          </div>

          <div className="hidden lg:block w-64 h-48 rounded-2xl overflow-hidden shadow-inner bg-surface-container shrink-0">
            <div
              className="bg-cover bg-center w-full h-full opacity-80"
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAzUXey8c2rmbue1WJfSfFnDvA0so0eofwn0C05UkiyF0grGB054kmajYffQs6hjQ-Sp_y8U605jTEqJIsFRgMeYzjYp3o1kLrUSml_6-MdBU1NY-bPYGE6_th-WHx3gQnWhmwbWb3NR5HcDOPBi_vMRF_2hBNjrCInvExTtFEom5yhyUObNmbSGzYWrHFLjMIuzwiwivGpBmdXgM5CPUQ3H5hWySoG_NwU2Gvyh4UZDKjU6OSLa9RN')",
              }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};
