import { GoogleGenerativeAI } from "@google/generative-ai";
import { PosterSettings, PosterVersion, ImageRole, Language, AspectRatio } from "./types";

const MAX_CONCURRENT = 3;
const DEFAULT_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyBjtuI-8Psxm5NQquGE0dIXn7gu3Ots2vg";

const COMPANY_CONTEXT = `
  Company: Crazy Turtle (Your Marketing Genie)
  Brand Voice: Creative, bold, professional, futuristic, and strategic.
  Mission: Bringing imagination to reality with 360-degree marketing solutions.
  Aesthetic: Obsidian dark backgrounds (#05060F), Electric Purple (#7C5CFF) and Neon Glow accents, glassmorphism, 3D depth, and cinematic lighting.
`;

const getAIClient = (forceKey?: string) => {
  const apiKey = forceKey || DEFAULT_API_KEY;
  console.log("DEBUG: Using API Key (truncated):", apiKey.substring(0, 10) + "...");
  return new GoogleGenerativeAI(apiKey);
};

export const analyzeStyleFromImage = async (imageBase64: string): Promise<string> => {
  console.log("DEBUG: Analyzing image style...");
  const ai = getAIClient();
  const model = ai.getGenerativeModel({ model: "gemini-3-flash-preview" });
  
  const prompt = `
    ${COMPANY_CONTEXT}
    Analyze the VISUAL STYLE of this image. 
    Ignore any text, logos, or specific icons.
    Focus on: Composition, Lighting, Depth, Texture, and Artistic Technique (e.g., 3D Render, Oil Painting, Minimalist Vector, Cyberpunk, etc.).
    Extract the design DNA and describe it in a way that can be used to generate a NEW poster.
    Ensure the description is compatible with the Crazy Turtle brand colors: Obsidian (#05060F) and Electric Purple (#7C5CFF).
    Return only the descriptive style prompt.
  `;

  try {
    const [header, data] = imageBase64.split('base64,');
    const mimeType = header.split(':')[1].split(';')[0] || "image/png";

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: data,
          mimeType: mimeType
        }
      }
    ]);
    const response = await result.response;
    return response.text() || "Professional high-end marketing design.";
  } catch (error) {
    console.error("Style analysis failed:", error);
    return "Professional high-end marketing design.";
  }
};

export interface PosterIdea {
  id: string;
  theme: string;
  creative: string;
  copy: string;
  hook: string;
  subheadline: string;
  cta: string;
  prompt: string;
}

export interface BrainstormResult {
  ideas: PosterIdea[];
  visualDNA: string;
}

export const suggestPosterIdeas = async (imageBase64: string, serviceDetails?: string, userPrompt?: string): Promise<BrainstormResult> => {
  console.log("DEBUG: Suggesting poster ideas with service details and user prompt context.");
  const ai = getAIClient();
  const model = ai.getGenerativeModel({ model: "gemini-3-flash-preview" });
  
  const serviceContext = serviceDetails 
    ? `TARGET SERVICE CONTEXT:
       ${serviceDetails}
       Use these details to make the poster highly relevant to potential clients for this specific service.`
    : `Focus on "Crazy Turtle's" core 360-degree marketing solutions.`;

  const userContext = userPrompt
    ? `USER SPECIFIC INSTRUCTIONS:
       ${userPrompt}
       IMPORTANT: Priority should be given to these instructions. If the user mentions a specific texture, font style, character, or theme, incorporate it into the visual DNA and the prompts.`
    : "";

  const prompt = `
    ${COMPANY_CONTEXT}
    As a Creative Director at "Crazy Turtle", analyze this reference image, the provided service details, and any user-specific instructions to create a "Premium Marketing Agency Presentation" poster.
    
    ${serviceContext}

    ${userContext}

    COMPOSITION ANATOMY:
    1. **Background Layer**: Extremely large, low-opacity faded typography acting as a texture layer.
    2. **Main Headline**: The Hook rendered in a CONSISTENT, bold, clean premium sans-serif typeface.
    3. **Sub-headline**: A supporting line of text that complements the main headline.
    4. **Showcase Area**: A primary focal subject derived from the reference image and user prompt (centered, sharp focus).
    5. **Supporting Elements**: Two secondary versions or related elements from the reference (left and right, rotated/angled, lower opacity/blurred) placed behind the main one.
    6. **Depth**: 4-layer stack: Faded Type -> Secondary Supporting Subjects -> Main Focal Subject -> Soft Glow/Shadow.

    DESIGN RULES:
    - **Typography**: Use ONE consistent, modern geometric sans-serif font family. 
    - **Color Accent**: At least one word in the headline MUST be rendered in pure white (#FFFFFF). To make it visible on the light background, place it on a sharp, high-contrast rectangular accent block (e.g., in a dark charcoal or brand-colored block).
    - **No Humans**: Strictly exclude any people unless specifically requested by the user character-wise.
    - **Light Mode**: Pure white or light neutral backgrounds unless user specifies otherwise.
    - **Variation**: Ensure each of the 3 ideas is distinct in its visual approach and thematic angle.

    INSTRUCTIONS:
    1. **Visual DNA**: Describe the style in a MINIMALIST EDITORIAL aesthetic with consistent typography, incorporating any user-requested textures or styles.
    2. **Strategic Ideas**: Suggest 3 ideas. Each MUST have these exact lowercase keys:
       - **theme**: A unique title for the idea.
       - **hook**: A short, punchy main headline.
       - **subheadline**: A 1-sentence sub-headline.
       - **copy**: A 2-3 sentence description for social media.
       - **cta**: A direct call-to-action.
       - **prompt**: A high-resolution prompt for image generation.
         **CRITICAL**: Include instructions to render the main headline "[INSERT HOOK HERE]" and sub-headline "[INSERT SUBHEADLINE HERE]" in the specified typography style. Ensure the prompt reflects the user's custom instructions (textures, characters, etc.).

    Output JSON with "visualDNA" and "ideas".
  `;

  try {
    const [header, data] = imageBase64.split('base64,');
    const mimeType = header.split(':')[1].split(';')[0] || "image/png";

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: data,
          mimeType: mimeType
        }
      }
    ]);
    const response = await result.response;
    let text = response.text() || "";
    console.log("DEBUG: suggestPosterIdeas AI raw response:", text);
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      text = jsonMatch[0];
    }
    
    const parsed = JSON.parse(text);
    return {
      visualDNA: parsed.visualDNA || parsed.visualdna || "Professional marketing design.",
      ideas: (parsed.ideas || []).map((idea: any, index: number) => ({
        theme: idea.theme || idea.Theme || "Marketing Concept",
        hook: idea.hook || idea.Hook || "Premium Solution",
        subheadline: idea.subheadline || idea.Subheadline || "Crafted for Excellence",
        copy: idea.copy || idea.Copy || "Transform your brand today.",
        cta: idea.cta || idea.CTA || "Contact Us",
        prompt: idea.prompt || idea.Prompt || "Professional marketing poster.",
        id: `idea_${index}_${Math.random().toString(36).substr(2, 5)}`
      }))
    };
  } catch (error) {
    console.error("Poster idea suggestion failed:", error);
    return { ideas: [], visualDNA: "" };
  }
};

// Vercel Deployment Trigger: Refined JSON parsing and style analysis logic.
export const enhancePrompt = async (settings: PosterSettings): Promise<string> => {
  console.log("DEBUG: Enhancing prompt for:", settings.prompt);
  const ai = getAIClient();
  const model = ai.getGenerativeModel({ model: "gemini-3-flash-preview" });
  
  // Synthesize style from multiple sources
  let styleGuide = settings.styleDescription;
  
  if (settings.extractedStylePrompt && settings.styleReferenceText) {
    styleGuide = `SYNTHESIZE these two style directions: 
      1. Visual DNA from reference: ${settings.extractedStylePrompt}
      2. Specific Written Instructions: ${settings.styleReferenceText}
      The goal is to merge the aesthetic of the image with the specific thematic constraints of the text.`;
  } else if (settings.extractedStylePrompt) {
    styleGuide = `Apply this analyzed visual style: ${settings.extractedStylePrompt}`;
  } else if (settings.styleReferenceText) {
    styleGuide = `Follow this design style guide: ${settings.styleReferenceText}`;
  }

  const prompt = `
    ${COMPANY_CONTEXT}
    As a high-end AI product architect, transform this simple user request into a professional poster design specification.
    
    Request: ${settings.prompt}
    Design Style Guide: ${styleGuide}
    Color Palette: ${settings.colorTheme} (Prioritize Obsidian and Electric Purple).
    Target Aspect Ratio: ${settings.ratio} (${settings.ratio === AspectRatio.SQUARE ? 'Square' : settings.ratio === AspectRatio.PORTRAIT ? 'Vertical/Portrait' : settings.ratio === AspectRatio.STORY ? 'Vertical/Story' : 'Horizontal'})
    Output Resolution Detail: ${settings.resolution} (Pro Quality)
    
    Instructions:
    - Define a strong visual hierarchy suitable for ${settings.ratio} format.
    - If a style guide is provided, integrate it seamlessly.
    - **CRITICAL**: If the Request contains a specific Headline or Sub-headline (e.g., inside quotes or as a "render" instruction), you MUST preserve that exact text and include a strict instruction to render it clearly on the poster.
    - Suggest dynamic typography that highlights the main headline and supports the sub-headline.
    - Describe lighting and mood (Cinematic, Neon, 3D).
    
    Return only the refined design prompt in English.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text() || settings.prompt;
    console.log("DEBUG: Enhanced prompt result:", text);
    return text;
  } catch (error) {
    console.error("DEBUG: enhancePrompt error:", error);
    return settings.prompt;
  }
};

export const generateCaption = async (version: PosterVersion, imageIdx: number): Promise<string> => {
  console.log("DEBUG: Generating caption...");
  const ai = getAIClient();
  const model = ai.getGenerativeModel({ model: "gemini-3-flash-preview" });
  
  const langText = version.settings.language === Language.BANGLA ? "Bengali (Bangla)" : "English";
  
  const prompt = `
    ${COMPANY_CONTEXT}
    Generate a short, engaging social media post caption in ${langText} for this specific poster.
    Concept: "${version.settings.prompt}"
    Platform Context: Designed for ${version.settings.ratio} format.
    Requirements:
    - Tone: Professional yet bold ("Marketing Genie" style).
    - Include 3 relevant hashtags including #CrazyTurtle.
    - Return only the text in ${langText}.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text() || "Bring your imagination to reality with Crazy Turtle! #design #marketing #CrazyTurtle";
    console.log("DEBUG: Caption result:", text);
    return text;
  } catch (error) {
    console.error("DEBUG: generateCaption error:", error);
    return "Bring your imagination to reality with Crazy Turtle! #design #marketing #CrazyTurtle";
  }
};

const generateSingleImage = async (settings: PosterSettings, finalPrompt: string, modelName: string = "gemini-3-pro-image-preview"): Promise<string> => {
  console.log(`DEBUG: Calling ${modelName} for image generation...`);
  const ai = getAIClient();
  const model = ai.getGenerativeModel({ 
    model: modelName,
  });

  // Ensure parts is fresh every time to avoid residual data issues
  const parts: any[] = [];
  
  parts.push({ text: `
    THINK: I am a professional high-end marketing design architect for "Crazy Turtle".
    
    CORE TASK: Create a premium marketing poster.
    
    POSTER CONCEPT: ${finalPrompt}
    
    TECHNICAL CONSTRAINTS:
    - Ratio: ${settings.ratio}
    - Quality: Masterpiece / 4K
    - Colors: Obsidian (#05060F) and Electric Purple (#7C5CFF)
    
    STRICT BRANDING INSTRUCTION (MANDATORY):
    - DO NOT include ANY logos of "Crazy Turtle" or other brands.
    - DO NOT include any turtle-related icons.
    - Focus on the visual concept and ensure ALL requested text (Main Headline and Sub-headline) are rendered with ultra-sharp, professional typography.
    - The Main Headline should be the dominant text element, followed by the Sub-headline.
    
    Output only the image data.
  `.trim() });

  if (settings.styleReferenceImage && settings.styleReferenceImage.includes('base64,')) {
    console.log("DEBUG: Including style reference image.");
    const [header, data] = settings.styleReferenceImage.split('base64,');
    const mimeType = header.split(':')[1].split(';')[0] || "image/png";
    parts.push({
      inlineData: {
        data: data,
        mimeType: mimeType
      }
    });
  }

  try {
    const result = await model.generateContent({ 
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 1.0,
        topP: 0.95,
      }
    });
    
    const response = await result.response;
    
    // Nano Banana Pro returns image data in parts
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        console.log("DEBUG: Image data received successfully.");
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error(`ERR_NO_IMAGE_DATA: ${modelName} did not return an image part. Check prompt or safety filters.`);
  } catch (error: any) {
    console.error(`DEBUG: generateSingleImage (${modelName}) error:`, error);
    throw new Error(`ERR_GENERATION_FAILED_${modelName}: ${error.message}`);
  }
};

export const generatePosters = async (settings: PosterSettings, modelName?: string): Promise<PosterVersion> => {
  console.log("DEBUG: generatePosters started.");
  const finalPrompt = settings.autoEnhance ? await enhancePrompt(settings) : settings.prompt;
  const count = Math.min(settings.posterCount, MAX_CONCURRENT);
  const images = await Promise.all(Array.from({ length: count }, () => generateSingleImage(settings, finalPrompt, modelName)));
  console.log("DEBUG: All posters generated.");
  return { id: Math.random().toString(36).substr(2, 9), images, settings: { ...settings }, timestamp: Date.now() };
};