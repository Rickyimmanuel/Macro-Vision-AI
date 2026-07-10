"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface MealItem {
  name: string;
  weightGrams: number;
  kcal: number;
  proteinGrams: number;
  carbGrams: number;
  fatGrams: number;
  confidence: "HIGH" | "MEDIUM" | "LOW";
  x: number; // marker x coordinate (percentage, 0-100)
  y: number; // marker y coordinate (percentage, 0-100)
  icon: string; // material symbols icon name
}

export interface MealLog {
  id: string;
  title: string;
  imageSrc: string;
  timestamp: string;
  mealType: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  kcal: number;
  weightGrams: number;
  items: MealItem[];
  micronutrients: {
    vitaminA: number;
    vitaminC: number;
    vitaminD: number;
    vitaminB12: number;
    iron: number;
    zinc: number;
    magnesium: number;
    potassium: number;
  };
  recommendations: {
    type: "add" | "reduce" | "neutral";
    title: string;
    description: string;
  }[];
  insight: string;
}

export interface UserProfile {
  name: string;
  age: number;
  weight: number;
  height: number;
  gender: "male" | "female" | "";
  activityLevel: number; // factor like 1.2, 1.375
  targetGoal: "muscle_gain" | "maintenance" | "fat_loss";
  dailyCalorieTarget: number;
}

interface AppContextProps {
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  logs: MealLog[];
  addLog: (log: MealLog) => void;
  currentTab: "onboarding" | "dashboard" | "scanner" | "settings" | "report";
  setCurrentTab: (tab: "onboarding" | "dashboard" | "scanner" | "settings" | "report") => void;
  selectedMeal: MealLog | null;
  setSelectedMeal: (meal: MealLog | null) => void;
  isLoaded: boolean;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const calculateCalorieTarget = (
  age: number,
  weight: number,
  height: number,
  gender: "male" | "female" | "",
  activityLevel: number,
  targetGoal: "muscle_gain" | "maintenance" | "fat_loss"
): number => {
  if (!age || !weight || !height || !gender) return 2000;

  // Harris-Benedict Equation
  let bmr = 0;
  if (gender === "male") {
    bmr = 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age;
  } else {
    bmr = 447.593 + 9.247 * weight + 3.098 * height - 4.330 * age;
  }

  const tdee = bmr * activityLevel;

  let target = tdee;
  if (targetGoal === "muscle_gain") {
    target += 300;
  } else if (targetGoal === "fat_loss") {
    target -= 400;
  }

  return Math.round(target);
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [profile, setProfileState] = useState<UserProfile>({
    name: "Alex Rivera",
    age: 28,
    weight: 78.5,
    height: 170,
    gender: "",
    activityLevel: 1.375,
    targetGoal: "maintenance",
    dailyCalorieTarget: 2400,
  });

  const [apiKey, setApiKeyState] = useState("");
  const [logs, setLogs] = useState<MealLog[]>([]);
  const [currentTab, setCurrentTab] = useState<"onboarding" | "dashboard" | "scanner" | "settings" | "report">("onboarding");
  const [selectedMeal, setSelectedMeal] = useState<MealLog | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem("mv_profile");
      const storedKey = localStorage.getItem("mv_api_key");
      const storedLogs = localStorage.getItem("mv_logs");

      if (storedProfile) {
        setProfileState(JSON.parse(storedProfile));
      }
      if (storedKey) {
        setApiKeyState(storedKey);
      }
      if (storedLogs) {
        setLogs(JSON.parse(storedLogs));
      }

      // If key is set and profile gender is selected, go straight to dashboard
      const prof = storedProfile ? JSON.parse(storedProfile) : null;
      if (prof && prof.gender) {
        setCurrentTab("dashboard");
      } else {
        setCurrentTab("onboarding");
      }
    } catch (e) {
      console.error("Error reading localStorage", e);
    }
    setIsLoaded(true);
  }, []);

  const setProfile = (newProfile: UserProfile) => {
    const dailyCalorieTarget = calculateCalorieTarget(
      newProfile.age,
      newProfile.weight,
      newProfile.height,
      newProfile.gender,
      newProfile.activityLevel,
      newProfile.targetGoal
    );
    const updated = { ...newProfile, dailyCalorieTarget };
    setProfileState(updated);
    localStorage.setItem("mv_profile", JSON.stringify(updated));
  };

  const setApiKey = (key: string) => {
    setApiKeyState(key);
    localStorage.setItem("mv_api_key", key);
  };

  const addLog = (log: MealLog) => {
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    localStorage.setItem("mv_logs", JSON.stringify(updatedLogs));
  };

  return (
    <AppContext.Provider
      value={{
        profile,
        setProfile,
        apiKey,
        setApiKey,
        logs,
        addLog,
        currentTab,
        setCurrentTab,
        selectedMeal,
        setSelectedMeal,
        isLoaded,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
