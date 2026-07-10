"use client";

import React from "react";
import { AppProvider, useApp } from "../context/AppContext";
import { Onboarding } from "../components/Onboarding";
import { Dashboard } from "../components/Dashboard";
import { Scanner } from "../components/Scanner";
import { NutrientReport } from "../components/NutrientReport";
import { Settings } from "../components/Settings";

function AppShellContent() {
  const { currentTab, setCurrentTab, isLoaded } = useApp();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <span className="material-symbols-outlined text-4xl text-primary animate-spin">sync</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* TopAppBar header */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-4 md:px-10 h-16 bg-surface/75 backdrop-blur-xl border-b border-white/20 shadow-sm">
        <div
          onClick={() => setCurrentTab(currentTab === "onboarding" ? "onboarding" : "dashboard")}
          className="font-headline text-lg font-bold text-primary cursor-pointer select-none"
        >
          MacroVision AI
        </div>
        {currentTab !== "onboarding" && (
          <nav className="hidden md:flex gap-8 items-center h-full">
            <button
              onClick={() => setCurrentTab("dashboard")}
              className={`font-semibold text-xs transition-colors cursor-pointer pb-1 border-b-2 ${
                currentTab === "dashboard" || currentTab === "report"
                  ? "text-primary border-primary"
                  : "text-on-surface-variant border-transparent hover:text-primary"
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentTab("scanner")}
              className={`font-semibold text-xs transition-colors cursor-pointer pb-1 border-b-2 ${
                currentTab === "scanner"
                  ? "text-primary border-primary"
                  : "text-on-surface-variant border-transparent hover:text-primary"
              }`}
            >
              Scanner
            </button>
            <button
              onClick={() => setCurrentTab("settings")}
              className={`font-semibold text-xs transition-colors cursor-pointer pb-1 border-b-2 ${
                currentTab === "settings"
                  ? "text-primary border-primary"
                  : "text-on-surface-variant border-transparent hover:text-primary"
              }`}
            >
              Settings
            </button>
          </nav>
        )}
        <div className="flex items-center gap-2">
          {currentTab !== "onboarding" && (
            <>
              <button
                onClick={() => setCurrentTab("settings")}
                className="p-2 hover:bg-primary/10 rounded-full transition-all active:scale-95 duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-primary text-xl font-bold">
                  account_circle
                </span>
              </button>
              <button
                onClick={() => setCurrentTab("settings")}
                className="p-2 hover:bg-primary/10 rounded-full transition-all active:scale-95 duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-primary text-xl font-bold">
                  settings
                </span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main content canvas */}
      <main className="flex-grow pt-24 pb-28 md:pb-12 px-4 md:px-10 max-w-[1280px] w-full mx-auto">
        {currentTab === "onboarding" && <Onboarding />}
        {currentTab === "dashboard" && <Dashboard />}
        {currentTab === "scanner" && <Scanner />}
        {currentTab === "report" && <NutrientReport />}
        {currentTab === "settings" && <Settings />}
      </main>

      {/* Bottom nav for Mobile only */}
      {currentTab !== "onboarding" && (
        <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 pb-safe px-4 bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.04)] rounded-t-2xl border-t border-outline-variant/10">
          <button
            onClick={() => setCurrentTab("dashboard")}
            className={`flex flex-col items-center justify-center transition-all px-4 py-1.5 rounded-xl cursor-pointer ${
              currentTab === "dashboard" || currentTab === "report"
                ? "bg-secondary-container text-white"
                : "text-on-surface-variant hover:bg-secondary-container/10"
            }`}
          >
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: currentTab === "dashboard" || currentTab === "report" ? "'FILL' 1" : "'FILL' 0" }}>dashboard</span>
            <span className="text-[10px] font-bold mt-0.5">Dashboard</span>
          </button>
          <button
            onClick={() => setCurrentTab("scanner")}
            className={`flex flex-col items-center justify-center transition-all px-4 py-1.5 rounded-xl cursor-pointer ${
              currentTab === "scanner"
                ? "bg-secondary-container text-white"
                : "text-on-surface-variant hover:bg-secondary-container/10"
            }`}
          >
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: currentTab === "scanner" ? "'FILL' 1" : "'FILL' 0" }}>photo_camera</span>
            <span className="text-[10px] font-bold mt-0.5">Scanner</span>
          </button>
          <button
            onClick={() => setCurrentTab("settings")}
            className={`flex flex-col items-center justify-center transition-all px-4 py-1.5 rounded-xl cursor-pointer ${
              currentTab === "settings"
                ? "bg-secondary-container text-white"
                : "text-on-surface-variant hover:bg-secondary-container/10"
            }`}
          >
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: currentTab === "settings" ? "'FILL' 1" : "'FILL' 0" }}>settings</span>
            <span className="text-[10px] font-bold mt-0.5">Settings</span>
          </button>
        </nav>
      )}

      {/* Floating Action Button for Desktop Only (Scanner) */}
      {currentTab !== "onboarding" && currentTab !== "scanner" && (
        <button
          onClick={() => setCurrentTab("scanner")}
          className="hidden md:flex fixed bottom-10 right-10 w-14 h-14 bg-secondary-container text-white rounded-full items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all z-40 cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
            photo_camera
          </span>
        </button>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <AppShellContent />
    </AppProvider>
  );
}
