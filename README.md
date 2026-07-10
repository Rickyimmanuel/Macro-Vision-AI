<div align="center">

# 🥗 MacroVision AI

### *Food Macro & Micronutrient Vision Tracker*

**Identify calories, macros, micronutrients, and spice health intelligence from pictures of your meals — powered by Gemini AI, running client-side.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://macro-vision-ai.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

</div>

---

## 🌐 Live Deployment

MacroVision AI is deployed and live on **Vercel**:

> 🔗 **[https://macro-vision-ai.vercel.app/](https://macro-vision-ai.vercel.app/)**

No sign-up required. Works in Demo Mode out of the box — connect your own Gemini API key in Settings to unlock real-time AI food scanning.

---

## ✨ Features

### 📷 AI Meal Scanner
- **Photo Upload** — drag and drop or select any JPG/PNG image of your meal
- **Live Camera Capture** — use your device's rear camera to photograph food in real time
- **Gemini AI Vision Analysis** — powered by Google's Gemini API for accurate item identification, weight estimation, and calorie counting
- **Demo Mode** — built-in preset meals (Paneer Tikka, Dal Thali, Greek Yogurt) for instant demonstration without an API key
- **Interactive Item Markers** — hover over detected food items overlaid on your meal photo to see per-item nutrition
- **AI Recommendations** — contextual suggestions (add, reduce, or swap items) to improve your meal's nutritional profile
- **Confidence Scoring** — each detected item is tagged `HIGH` or `MEDIUM` confidence

### 📊 Smart Dashboard
- **Calorie Remaining Card** — live calorie budget tracking against your personalised daily target
- **Macro Progress Rings** — animated SVG progress rings for Protein, Carbs, and Fats
- **Goal-Adjusted Targets** — protein targets automatically shift based on your goal (Muscle Gain · Fat Loss · Maintenance)
- **Insight of the Day** — context-aware nutrition tips and protein strategy cards
- **Indian Cuisine Focus Card** — culturally relevant tips (e.g. swapping Creamy Paneer for Tawa Paneer) with calorie-saving insights
- **Quick Scan CTA** — one-tap shortcut to jump into the Meal Scanner
- **Recent Meals History** — scrollable log of all scanned meals with timestamps, meal types, and calorie totals; click any entry to re-open its full report

### 🧬 Nutrient Report
- **Full Macro Breakdown** — interactive donut chart displaying Protein / Carbs / Fats split with gram counts and percentages
- **Micronutrient Profile** — progress bars for Vitamins (A, C, D, B12) and Minerals (Iron, Zinc, Magnesium, Potassium) as % of daily values
- **Spice Intelligence Panel** — unique to Indian cuisine; highlights bioactive benefits of detected spices (e.g. curcumin's anti-inflammatory effects, cumin's digestive enzyme boost)
- **Recovery Insight** — AI-generated insight describing how the meal supports post-workout or daily recovery
- **One-click Log to History** — save any scanned meal to your daily log directly from the report view

### 🧑‍⚕️ Personalised Onboarding
- **6-step onboarding flow** gathering name, gender, age, height, weight, and activity level
- **Mifflin-St Jeor BMR calculation** to derive a personalised daily calorie target
- **Goal Selection** — choose between Muscle Gain, Maintenance, or Fat Loss to calibrate macro targets

### ⚙️ Settings
- **Profile Management** — update weight, height, age, activity level, and fitness goal at any time; calorie targets recalculate automatically
- **Gemini API Key Integration** — connect your own Google Gemini API key with live key verification; stored client-side only (never sent to any server)
- **Demo / Live toggle** — app gracefully falls back to mock analysis when no key is configured

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| UI Library | [React 19](https://react.dev/) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| AI Model | [Google Gemini API](https://ai.google.dev/) (client-side) |
| Icons | [Material Symbols Outlined](https://fonts.google.com/icons) |
| Deployment | [Vercel](https://vercel.com/) |

---

## 🚀 Getting Started (Local Development)

### Prerequisites

- Node.js 18+
- A [Google Gemini API Key](https://aistudio.google.com/app/apikey) *(optional — Demo Mode works without one)*

### Installation

```bash
# Clone the repository
git clone https://github.com/Rickyimmanuel/Macro-Vision-AI.git
cd Macro-Vision-AI

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Using your Gemini API Key

1. Navigate to the **Settings** tab in the app
2. Paste your Gemini API key and click **Verify**
3. Once verified, real-time AI food scanning is activated — no env file required

---

## 🗂️ Project Structure

```
src/
├── app/                   # Next.js App Router (layout, page, metadata)
├── components/
│   ├── Dashboard.tsx      # Main dashboard with calorie ring, macro rings & history
│   ├── Scanner.tsx        # AI meal scanner with camera & upload support
│   ├── NutrientReport.tsx # Detailed macro + micro report per meal
│   ├── Onboarding.tsx     # Multi-step user profile setup
│   └── Settings.tsx       # Profile editing & API key management
├── context/
│   └── AppContext.tsx     # Global state (profile, logs, selected meal, API key)
└── services/
    └── gemini.ts          # Gemini API integration & mock analysis engine
```

---

## 🔒 Privacy

MacroVision AI is **fully client-side**. Your Gemini API key, profile data, and meal history are stored only in your browser's local state — nothing is sent to any external server beyond direct calls to Google's Gemini API.

---

## 📄 License

This project is private. All rights reserved.

---

<div align="center">
Built with ❤️ and deployed on <a href="https://vercel.com/">Vercel</a>
</div>
