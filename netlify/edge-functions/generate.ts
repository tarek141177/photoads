/// <reference types="https://esm.sh/@netlify/edge-functions@2.8.0" />
import { GoogleGenAI, Modality } from "https://esm.sh/@google/genai@1.28.0";

// الوصول إلى مفتاح API بأمان من متغيرات بيئة Netlify
const API_KEY = Netlify.env.get("API_KEY");

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const creativePrompts: string[] = [
  "صورة للمنتج بأسلوب حياة، مع شخص يستخدم المنتج في بيئة منزلية مريحة.",
  "صورة مقربة للمنتج مع التركيز على التفاصيل الدقيقة، مع خلفية بسيطة وأنيقة.",
  "صورة للمنتج معروض على منصة عرض فاخرة، بإضاءة درامية تبرز فخامته.",
  "صورة للمنتج في بيئة خارجية طبيعية، مثل حديقة أو شاطئ، ليعطي إحساسًا بالانتعاش.",
  "صورة إبداعية للمنتج مع عناصر جرافيكية ملونة ومتطايرة حوله لجعله يبدو ممتعًا وحيويًا."
];

const generateSingleImage = async (ai: GoogleGenAI, base64Image: string, mimeType: string, prompt: string): Promise<string> => {
  const model = 'gemini-2.5-flash-image';
  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image data found in API response.");
};

export default async (req: Request) => {
  // التعامل مع طلبات CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (!API_KEY) {
    return new Response(JSON.stringify({ error: "API_KEY environment variable not set on server." }), { 
      status: 500, 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });
  }
  
  try {
    const { base64Image, mimeType, userPrompt } = await req.json();

    if (!base64Image || !mimeType) {
        return new Response(JSON.stringify({ error: "Missing image data." }), { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        });
    }

    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const generatedImages: string[] = [];

    // استخدام حلقة تسلسلية لتجنب مشاكل حدود الطلبات المتزامنة
    for (const creativePrompt of creativePrompts) {
      try {
        const fullPrompt = userPrompt ? `${userPrompt}. ${creativePrompt}` : creativePrompt;
        const imageUrl = await generateSingleImage(ai, base64Image, mimeType, fullPrompt);
        generatedImages.push(imageUrl);
      } catch (error) {
        console.error(`Could not generate image for one of the prompts. Continuing...`, error);
      }
    }

    if (generatedImages.length === 0) {
        throw new Error("Failed to generate any images after trying all prompts.");
    }
    
    return new Response(JSON.stringify({ images: generatedImages }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error in generation function:", error);
    return new Response(JSON.stringify({ error: error.message || "An unknown error occurred." }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};