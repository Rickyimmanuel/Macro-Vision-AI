import { MealLog, MealItem } from "../context/AppContext";

export const verifyGeminiApiKey = async (apiKey: string): Promise<boolean> => {
  const trimmedKey = (apiKey || "").trim();
  if (!trimmedKey) return false;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${trimmedKey}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.ok;
  } catch (error) {
    console.error("Error verifying Gemini API Key", error);
    return false;
  }
};

export const analyzeMealImage = async (
  imageSrc: string, // Base64 image data URL or similar
  apiKey: string
): Promise<Omit<MealLog, "id" | "timestamp" | "mealType" | "imageSrc">> => {
  const trimmedKey = (apiKey || "").trim();
  if (!trimmedKey) {
    throw new Error("Gemini API key is required");
  }

  // Extract base64 content
  const base64Data = imageSrc.split(",")[1];
  const mimeType = imageSrc.split(";")[0].split(":")[1] || "image/jpeg";

  const prompt = `
Analyze this meal photo and provide a precise macro and micronutrient breakdown.
Identify each specific food item present in the photo. For each item, estimate its weight (grams), calories (kcal), macros (protein, carbs, fat in grams), confidence of detection (HIGH, MEDIUM, or LOW), and its approximate 2D center coordinate on the image (x and y, both as integer percentages from 0 to 100, where 0,0 is the top-left and 100,100 is the bottom-right). Also suggest an appropriate Material Symbols icon name for each item (e.g. 'restaurant', 'grain', 'bakery_dining', 'local_pizza', 'egg', 'soup_kitchen', 'grass').

You must prioritize detecting Indian cuisine (such as curries, paneer, naan, rice, dal, etc.) with high specificity.

Provide the response in the following JSON format:
{
  "title": "A descriptive title for the overall meal (e.g., 'Traditional Paneer Tikka & Naan')",
  "weightGrams": totalEstimatedWeightGrams,
  "kcal": totalKcal,
  "items": [
    {
      "name": "Food Item Name",
      "weightGrams": 150,
      "kcal": 340,
      "proteinGrams": 18,
      "carbGrams": 12,
      "fatGrams": 24,
      "confidence": "HIGH",
      "x": 45,
      "y": 35,
      "icon": "restaurant"
    }
  ],
  "micronutrients": {
    "vitaminA": dailyValuePercent,
    "vitaminC": dailyValuePercent,
    "vitaminD": dailyValuePercent,
    "vitaminB12": dailyValuePercent,
    "iron": dailyValuePercent,
    "zinc": dailyValuePercent,
    "magnesium": dailyValuePercent,
    "potassium": dailyValuePercent
  },
  "recommendations": [
    {
      "type": "add",
      "title": "Fiber Optimization",
      "description": "Add a small side salad or cucumber raita to increase fiber."
    }
  ],
  "insight": "A general recovery or health insight based on this meal (e.g. ideal for muscle recovery)."
}
`;

  try {
    let models = ["gemini-3.5-flash", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
    
    // Specialized model name patterns that don't support image input
    const excludePatterns = ["tts", "image", "embedding", "aqa", "thinking", "nano", "vision", "lite", "exp-", "preview-"];
    
    try {
      const modelsResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${trimmedKey}`
      );
      if (modelsResponse.ok) {
        const modelsData = await modelsResponse.json();
        const fetchedModels = (modelsData.models || [])
          .filter((m: any) => m.supportedGenerationMethods?.includes("generateContent"))
          .map((m: any) => m.name.replace("models/", ""))
          .filter((name: string) => !excludePatterns.some(p => name.toLowerCase().includes(p)));
        
        if (fetchedModels.length > 0) {
          const flashModels = fetchedModels.filter((name: string) => name.toLowerCase().includes("flash"));
          const proModels = fetchedModels.filter((name: string) => name.toLowerCase().includes("pro") && !name.toLowerCase().includes("flash"));
          const otherModels = fetchedModels.filter((name: string) => !name.toLowerCase().includes("flash") && !name.toLowerCase().includes("pro"));
          
          models = [...flashModels, ...proModels, ...otherModels];
          console.log("Dynamically discovered models:", models);
        }
      }
    } catch (err) {
      console.warn("Failed to fetch available models, using default list", err);
    }

    let response: Response | null = null;
    let lastError: any = null;

    for (const model of models) {
      try {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${trimmedKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: prompt },
                    {
                      inline_data: {
                        mime_type: mimeType,
                        data: base64Data,
                      },
                    },
                  ],
                },
              ],
            }),
          }
        );

        if (response.ok) {
          console.log(`Successfully used model: ${model}`);
          break;
        }

        const errText = await response.text();
        lastError = new Error(`Gemini API error for ${model}: ${response.status} - ${errText}`);
        // Skip to next model on: 404 not found, 429 rate limit, 400 modality/input errors
        if (response.status === 404 || response.status === 429 || response.status === 400 || errText.includes("not found") || errText.includes("RESOURCE_EXHAUSTED") || errText.includes("modality")) {
          console.warn(`Model ${model} unavailable (${response.status}), trying fallback...`);
          continue;
        }
        throw lastError;
      } catch (error: any) {
        lastError = error;
        if (error.message?.includes("404") || error.message?.includes("not found") || error.message?.includes("429") || error.message?.includes("RESOURCE_EXHAUSTED") || error.message?.includes("400") || error.message?.includes("modality")) {
          continue;
        }
        throw error;
      }
    }

    if (!response || !response.ok) {
      throw lastError || new Error("All fallback Gemini models failed.");
    }

    const data = await response.json();
    let responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!responseText) {
      throw new Error("No response content from Gemini");
    }

    // Strip potential markdown code block markers
    let cleanJson = responseText.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson.replace(/^```(?:json)?\n?/i, "");
      cleanJson = cleanJson.replace(/\n?```$/i, "");
    }
    cleanJson = cleanJson.trim();

    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Error analyzing image with Gemini", error);
    throw error;
  }
};

// High quality mock analysis for demo/preview cases when API key is missing
export const getMockMealAnalysis = (
  demoPreset: "paneer" | "thali" | "salad" = "paneer"
): Omit<MealLog, "id" | "timestamp" | "mealType" | "imageSrc"> => {
  if (demoPreset === "thali") {
    return {
      title: "Homemade Dal & Brown Rice",
      weightGrams: 510,
      kcal: 420,
      items: [
        {
          name: "Lentil Dal",
          weightGrams: 200,
          kcal: 180,
          proteinGrams: 12,
          carbGrams: 28,
          fatGrams: 3,
          confidence: "HIGH",
          x: 40,
          y: 35,
          icon: "soup_kitchen",
        },
        {
          name: "Brown Rice",
          weightGrams: 180,
          kcal: 200,
          proteinGrams: 4,
          carbGrams: 42,
          fatGrams: 1.5,
          confidence: "HIGH",
          x: 65,
          y: 50,
          icon: "grain",
        },
        {
          name: "Saag Sabzi",
          weightGrams: 130,
          kcal: 40,
          proteinGrams: 2,
          carbGrams: 6,
          fatGrams: 1,
          confidence: "MEDIUM",
          x: 35,
          y: 70,
          icon: "grass",
        },
      ],
      micronutrients: {
        vitaminA: 65,
        vitaminC: 90,
        vitaminD: 0,
        vitaminB12: 10,
        iron: 35,
        zinc: 20,
        magnesium: 55,
        potassium: 40,
      },
      recommendations: [
        {
          type: "neutral",
          title: "Optimize Iron Absorption",
          description: "Squeeze fresh lemon juice over the dal to enhance non-heme iron absorption.",
        },
      ],
      insight: "A highly balanced plant-based meal. Excellent for sustained energy release and daily fiber intake.",
    };
  } else if (demoPreset === "salad") {
    return {
      title: "Greek Yogurt & Berries Bowl",
      weightGrams: 310,
      kcal: 180,
      items: [
        {
          name: "Greek Yogurt",
          weightGrams: 200,
          kcal: 120,
          proteinGrams: 18,
          carbGrams: 6,
          fatGrams: 2.5,
          confidence: "HIGH",
          x: 50,
          y: 50,
          icon: "cookie",
        },
        {
          name: "Mixed Berries",
          weightGrams: 80,
          kcal: 40,
          proteinGrams: 0.5,
          carbGrams: 9,
          fatGrams: 0.2,
          confidence: "HIGH",
          x: 35,
          y: 40,
          icon: "nutrition",
        },
        {
          name: "Walnuts",
          weightGrams: 30,
          kcal: 20,
          proteinGrams: 1,
          carbGrams: 2,
          fatGrams: 1.8,
          confidence: "MEDIUM",
          x: 65,
          y: 60,
          icon: "grain",
        },
      ],
      micronutrients: {
        vitaminA: 15,
        vitaminC: 45,
        vitaminD: 25,
        vitaminB12: 30,
        iron: 5,
        zinc: 10,
        magnesium: 15,
        potassium: 12,
      },
      recommendations: [
        {
          type: "add",
          title: "Protein Strategy",
          description: "Excellent protein profile! Ideal for preventing muscle breakdown during recovery.",
        },
      ],
      insight: "A low-carb, gut-friendly snack rich in antioxidants and healthy omega-3 fats.",
    };
  }

  // Default: Paneer Tikka Masala (matches the scanner screen exactly)
  return {
    title: "Paneer Tikka Masala & Garlic Naan",
    weightGrams: 390,
    kcal: 715,
    items: [
      {
        name: "Paneer Tikka Masala",
        weightGrams: 180,
        kcal: 340,
        proteinGrams: 16,
        carbGrams: 10,
        fatGrams: 26,
        confidence: "HIGH",
        x: 48,
        y: 42,
        icon: "restaurant",
      },
      {
        name: "Basmati Rice",
        weightGrams: 150,
        kcal: 195,
        proteinGrams: 4,
        carbGrams: 41,
        fatGrams: 0.5,
        confidence: "HIGH",
        x: 22,
        y: 65,
        icon: "grain",
      },
      {
        name: "Garlic Naan",
        weightGrams: 60,
        kcal: 180,
        proteinGrams: 4,
        carbGrams: 26,
        fatGrams: 7,
        confidence: "MEDIUM",
        x: 18,
        y: 24,
        icon: "bakery_dining",
      },
    ],
    micronutrients: {
      vitaminA: 85,
      vitaminC: 110,
      vitaminD: 15,
      vitaminB12: 42,
      iron: 28,
      zinc: 12,
      magnesium: 64,
      potassium: 35,
    },
    recommendations: [
      {
        type: "add",
        title: "Fiber Optimization",
        description: "Add a small side salad or cucumber raita to increase fiber and improve digestion of these healthy fats.",
      },
      {
        type: "reduce",
        title: "Carb Balance",
        description: "Consider reducing the rice portion by 30% since you're already consuming naan to stay within your daily glucose target.",
      },
    ],
    insight: "High protein recovery meal. The high magnesium content combined with complex carbs makes this ideal for muscle replenishment.",
  };
};
