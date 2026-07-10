"use client";

import React, { useState, useRef, useEffect } from "react";
import { useApp, MealItem, MealLog } from "../context/AppContext";
import { analyzeMealImage, getMockMealAnalysis } from "../services/gemini";

export const Scanner: React.FC = () => {
  const { apiKey, addLog, setCurrentTab, setSelectedMeal } = useApp();
  const [image, setImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<Omit<MealLog, "id" | "timestamp" | "mealType" | "imageSrc"> | null>(null);
  const [hoveredItemIndex, setHoveredItemIndex] = useState<number | null>(null);
  const [selectedMealType, setSelectedMealType] = useState<"Breakfast" | "Lunch" | "Dinner" | "Snack">("Lunch");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      setImage(null);
      setScanResult(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      // Allow DOM state update for video element to render first
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check permissions.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setImage(dataUrl);
        stopCamera();
        triggerScan(dataUrl);
      }
    }
  };

  const handleImageUpload = (file: File) => {
    stopCamera();
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        const base64Image = e.target.result as string;
        setImage(base64Image);
        triggerScan(base64Image);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerScan = async (imageSrc: string) => {
    setIsScanning(true);
    setScanResult(null);

    // Mock scanning duration for 2.5 seconds
    setTimeout(async () => {
      try {
        if (apiKey) {
          const result = await analyzeMealImage(imageSrc, apiKey);
          setScanResult(result);
        } else {
          // If no API key, use mock analysis based on default preset
          const result = getMockMealAnalysis("paneer");
          setScanResult(result);
        }
      } catch (error) {
        console.error(error);
        alert("Live scanning failed. Loading fallback demo analysis instead.");
        setScanResult(getMockMealAnalysis("paneer"));
      } finally {
        setIsScanning(false);
      }
    }, 2500);
  };

  const loadDemoPreset = (preset: "paneer" | "thali" | "salad") => {
    let url = "";
    if (preset === "paneer") {
      url = "https://lh3.googleusercontent.com/aida-public/AB6AXuBlc1VV4uwyyoOJNTUaGZIx1d2IsdpFVOIqlcKj0OodKYjey_KIWNuqOePl3e_3PwjZ72xhDAzUOOdmZuRGtDbgCQdd9RQT_1jeNCIY21HxNiHfq4bjpXLYdbqVL7nXq2YkyqyP2UeP2Mqfi3GtN1rEysUYj4OqVcqmQRQMAHjRIOdYRCe7ZRptop6u4sd4Rw5S5-pBnQNMHk-GJEucPJZWcmM6m5Ljz3oc48p16UenEWyEwgLotvOH";
    } else if (preset === "thali") {
      url = "https://lh3.googleusercontent.com/aida-public/AB6AXuDuts506VppL2sAoQSJUNduUsvQO7Ior2NVr5OuezLzZltlU-ILFxemULX3sUoixEfLZ4qATiUc61IZ2BmxztGNjOXLkTjE_Wdx6zAw8QNOwjX3lBPuKXqsUKEEgozunSlTYDnz2noWcwtGIPLWTtNZdIQYb8jaWGq7DcLr8tkUqRD8bZhro8Cz_GuxfWmo9sqP1xbcvg1VNXDPy0lkX6pAEPHAzApevtcuw5nTc3okAovyAShzhHSv";
    } else if (preset === "salad") {
      url = "https://lh3.googleusercontent.com/aida-public/AB6AXuBpt0bXb2FqIS_iywODOXY5MbzdYMeb3aO4tl88V-7zVpgxwVUoNRS0Fmsjj6R7MYBzBXhEsoE0BBsN5MVn92HOEFF6mWfgfVRS9HWuuwPDUPdWX50BYCc5WV5VqLijRjpWtaVk21K7c2yOfmlBlMTby8Q987zdF08jqAW3lRjIA3fAgWGcPKtV8Qk68ncPcxxaHXZs_LnHrVaFo9iKWVviOnqmjpnNpP_NLwlmz4-CEEeolSfdZpdn";
    }

    setImage(url);
    setIsScanning(true);
    setScanResult(null);

    setTimeout(() => {
      const result = getMockMealAnalysis(preset);
      setScanResult(result);
      setIsScanning(false);
    }, 2000);
  };

  const handleLogMeal = () => {
    if (!scanResult || !image) return;

    const log: MealLog = {
      id: Math.random().toString(36).substr(2, 9),
      title: scanResult.title,
      imageSrc: image,
      timestamp: new Date().toISOString(),
      mealType: selectedMealType,
      kcal: scanResult.kcal,
      weightGrams: scanResult.weightGrams,
      items: scanResult.items as MealItem[],
      micronutrients: scanResult.micronutrients,
      recommendations: scanResult.recommendations,
      insight: scanResult.insight,
    };

    addLog(log);
    setSelectedMeal(log);
    setCurrentTab("dashboard");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in pb-12">
      {/* Top Banner Alert if no key */}
      {!apiKey && (
        <div className="lg:col-span-12 bg-secondary-container/10 border border-secondary-container/20 rounded-2xl p-4 flex gap-3 items-center">
          <span className="material-symbols-outlined text-secondary shrink-0">info</span>
          <p className="text-xs text-on-secondary-container leading-relaxed">
            <strong>Demo Mode:</strong> No Gemini API Key configured. Using local simulation. Input
            your API Key under <strong>Settings</strong> to analyze real-time food uploads!
          </p>
        </div>
      )}

      {/* Camera Viewport / Image Area (Left) */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl md:text-3xl font-headline font-bold text-on-surface">
              Meal Scanner
            </h1>
            <p className="text-sm text-on-surface-variant">
              Upload a meal or try a preset to analyze calories & metrics.
            </p>
          </div>
          {isScanning && (
            <div className="flex items-center gap-2 bg-primary-container/20 px-3 py-1 rounded-full border border-primary-container/30">
              <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
              <span className="text-xs text-on-primary-container font-semibold">AI Analyzing...</span>
            </div>
          )}
        </div>

        {/* Core Screen Viewport */}
        <div className="relative aspect-video lg:h-[500px] rounded-3xl overflow-hidden bg-black shadow-xl border-4 border-white flex items-center justify-center">
          {isCameraActive ? (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 z-20">
                <button
                  onClick={capturePhoto}
                  className="bg-primary hover:bg-primary/90 text-white font-bold p-4 rounded-full shadow-lg active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
                  title="Capture Photo"
                >
                  <span className="material-symbols-outlined text-2xl">photo_camera</span>
                </button>
                <button
                  onClick={stopCamera}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold p-4 rounded-full shadow-lg active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
                  title="Cancel"
                >
                  <span className="material-symbols-outlined text-2xl">close</span>
                </button>
              </div>
            </div>
          ) : image ? (
            <>
              {/* Scan Overlay Line */}
              {isScanning && <div className="scanning-line"></div>}

              {/* Action buttons overlay */}
              {!isScanning && (
                <div className="absolute top-4 right-4 z-20 flex gap-2">
                  <button
                    onClick={startCamera}
                    className="bg-black/60 hover:bg-black/80 text-white font-bold p-2.5 rounded-full backdrop-blur-sm transition-all cursor-pointer flex items-center justify-center"
                    title="Open Camera"
                  >
                    <span className="material-symbols-outlined text-base">photo_camera</span>
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-black/60 hover:bg-black/80 text-white font-bold p-2.5 rounded-full backdrop-blur-sm transition-all cursor-pointer flex items-center justify-center"
                    title="Upload New Photo"
                  >
                    <span className="material-symbols-outlined text-base">cloud_upload</span>
                  </button>
                </div>
              )}

              {/* Main Image */}
              <img
                src={image}
                alt="Meal scan"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-102"
              />

              {/* Markers Overlay */}
              {scanResult && !isScanning && (
                <div className="absolute inset-0 z-10">
                  {scanResult.items.map((item, idx) => (
                    <div
                      key={item.name}
                      style={{ left: `${item.x}%`, top: `${item.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                      onMouseEnter={() => setHoveredItemIndex(idx)}
                      onMouseLeave={() => setHoveredItemIndex(null)}
                    >
                      <div
                        className={`w-10 h-10 border-2 rounded-xl flex items-center justify-center marker-pulse backdrop-blur-sm transition-all ${
                          hoveredItemIndex === idx
                            ? "border-primary bg-primary/20 scale-110"
                            : "border-white bg-white/10"
                        }`}
                      >
                        <span className="material-symbols-outlined text-white text-lg">
                          {item.icon}
                        </span>
                      </div>
                      {/* Tooltip */}
                      <div
                        className={`absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-lg border border-outline-variant/30 transition-opacity duration-200 pointer-events-none z-50 ${
                          hoveredItemIndex === idx ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        <span className="text-[10px] font-bold text-primary whitespace-nowrap block">
                          {item.name}
                        </span>
                        <span className="text-[9px] text-on-surface-variant font-medium whitespace-nowrap">
                          {item.weightGrams}g • {item.kcal} kcal
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center p-8 flex flex-col items-center">
              <div className="flex gap-6 mb-4">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary shadow-inner cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                  title="Upload Photo"
                >
                  <span className="material-symbols-outlined text-3xl">cloud_upload</span>
                </div>
                <div
                  onClick={startCamera}
                  className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary shadow-inner cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                  title="Use Camera"
                >
                  <span className="material-symbols-outlined text-3xl">photo_camera</span>
                </div>
              </div>
              <p className="text-sm font-semibold text-white">Upload a photo or use camera</p>
              <p className="text-xs text-on-surface-variant/80 mt-1 max-w-xs leading-relaxed">
                Accepts JPG, PNG formats or direct webcam capture. Will identify items, weight estimates, and nutrients.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
            </div>
          )}
        </div>

        {/* Demo Preset Selector */}
        <div className="bg-white rounded-2xl p-4 border border-outline-variant/10 shadow-sm flex flex-col md:flex-row justify-between items-center gap-3">
          <span className="text-xs font-bold text-on-surface-variant">Try preset demo meals:</span>
          <div className="flex gap-2.5 flex-wrap">
            <button
              onClick={() => loadDemoPreset("paneer")}
              className="bg-primary/5 hover:bg-primary/10 border border-primary/20 text-primary text-xs font-bold px-3 py-2 rounded-xl active:scale-95 cursor-pointer transition-transform"
            >
              Paneer Tikka
            </button>
            <button
              onClick={() => loadDemoPreset("thali")}
              className="bg-secondary/5 hover:bg-secondary/10 border border-secondary/20 text-secondary text-xs font-bold px-3 py-2 rounded-xl active:scale-95 cursor-pointer transition-transform"
            >
              Dal Thali
            </button>
            <button
              onClick={() => loadDemoPreset("salad")}
              className="bg-tertiary/5 hover:bg-tertiary/10 border border-tertiary/20 text-tertiary text-xs font-bold px-3 py-2 rounded-xl active:scale-95 cursor-pointer transition-transform"
            >
              Greek Yogurt
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Sidebar (Right) */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        {scanResult ? (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-outline-variant/30 flex flex-col h-full justify-between">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-headline font-bold text-on-surface">Detected Items</h2>
                <span className="font-mono text-[10px] font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                  SCAN_V2.5
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-3 mb-6">
                {scanResult.items.map((item, idx) => (
                  <div
                    key={item.name}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all duration-200 ${
                      hoveredItemIndex === idx
                        ? "border-primary bg-primary/5 shadow-sm scale-102"
                        : "border-outline-variant/20 bg-surface-container-low hover:border-primary-container"
                    }`}
                    onMouseEnter={() => setHoveredItemIndex(idx)}
                    onMouseLeave={() => setHoveredItemIndex(null)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-tertiary-container/10 flex items-center justify-center text-tertiary">
                        <span className="material-symbols-outlined text-lg">{item.icon}</span>
                      </div>
                      <div>
                        <div className="text-xs font-bold text-on-surface">{item.name}</div>
                        <div className="text-[10px] text-on-surface-variant font-medium mt-0.5">
                          {item.weightGrams}g
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-on-surface">{item.kcal} kcal</div>
                      <div className={`text-[9px] font-extrabold tracking-wider uppercase mt-0.5 ${
                        item.confidence === "HIGH" ? "text-primary" : "text-secondary"
                      }`}>
                        {item.confidence}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bento Recommendations */}
              <div className="space-y-3 mb-6">
                {scanResult.recommendations.map((rec, i) => (
                  <div
                    key={i}
                    className={`p-4 rounded-2xl border flex gap-3 items-start ${
                      rec.type === "add"
                        ? "bg-primary-container/10 border-primary-container/20 text-on-primary-container"
                        : rec.type === "reduce"
                        ? "bg-secondary-container/10 border-secondary-container/20 text-on-secondary-container"
                        : "bg-surface-container-low border-outline-variant/20 text-on-surface"
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${
                      rec.type === "add"
                        ? "bg-primary-container text-white"
                        : rec.type === "reduce"
                        ? "bg-secondary-container text-white"
                        : "bg-outline text-white"
                    }`}>
                      <span className="material-symbols-outlined text-xs font-bold">
                        {rec.type === "add" ? "add_circle" : rec.type === "reduce" ? "do_not_disturb_on" : "lightbulb"}
                      </span>
                    </div>
                    <div>
                      <h5 className="text-xs font-bold">{rec.title}</h5>
                      <p className="text-[11px] opacity-80 mt-0.5 leading-relaxed">{rec.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total / Log Button */}
            <div className="pt-4 border-t border-outline-variant/30 mt-auto">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-on-surface-variant">Estimated Total</span>
                <span className="text-2xl font-headline font-bold text-on-surface">
                  {scanResult.kcal}{" "}
                  <span className="text-xs font-normal text-on-surface-variant font-sans">kcal</span>
                </span>
              </div>
              <div className="flex gap-2.5">
                <select
                  value={selectedMealType}
                  onChange={(e: any) => setSelectedMealType(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant/30 rounded-xl px-3 py-3 text-xs font-semibold text-on-surface focus:ring-2 focus:ring-primary-container"
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                  <option value="Snack">Snack</option>
                </select>
                <button
                  onClick={handleLogMeal}
                  className="flex-grow bg-primary text-white font-bold py-3.5 rounded-xl shadow-lg hover:bg-primary-container active:scale-98 transition-all cursor-pointer text-xs text-center"
                >
                  Log This Meal
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-outline-variant/30 flex flex-col justify-center items-center h-full min-h-[300px]">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">
              camera_enhance
            </span>
            <p className="text-sm font-semibold text-on-surface-variant">Awaiting Scan</p>
            <p className="text-xs text-on-surface-variant/70 mt-1 max-w-[200px] leading-relaxed">
              Upload a meal photo or select a preset to generate the nutritional analysis.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
