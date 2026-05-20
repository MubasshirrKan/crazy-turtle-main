
export enum AspectRatio {
  SQUARE = "1:1",
  PORTRAIT = "4:5",
  LANDSCAPE = "4:3",
  STORY = "9:16",
  BANNER = "16:9",
}

export enum Resolution {
  STANDARD = "1K",
  HIGH = "2K",
  ULTRA = "4K",
}

export enum ImageRole {
  BACKGROUND = "Background",
  STYLE = "Style",
  TEXTURE = "Texture",
  LOGO = "Logo/Branding",
}

export enum Language {
  ENGLISH = "en",
  BANGLA = "bn",
}

export interface ReferenceImage {
  id: string;
  data: string; // Base64
  role: ImageRole;
  strength: number; // 0.1 to 1.0
}

export interface FacebookConfig {
  pageId: string;
  accessToken: string;
}

export interface InstagramConfig {
  userId: string;
  accessToken: string;
}

export interface LinkedInConfig {
  personId: string;
  accessToken: string;
}

export interface CloudinaryConfig {
  cloudName: string;
  uploadPreset: string;
  apiKey?: string;
}

export interface SocialConfigs {
  facebook?: FacebookConfig;
  instagram?: InstagramConfig;
  linkedin?: LinkedInConfig;
  cloudinary?: CloudinaryConfig;
}

export interface PosterSettings {
  prompt: string;
  negativePrompt: string;
  styleDescription: string;
  colorTheme: string;
  ratio: AspectRatio;
  resolution: Resolution;
  posterCount: number;
  autoEnhance: boolean;
  referenceImages: ReferenceImage[];
  socialConfigs: SocialConfigs;
  language: Language;
  styleReferenceImage?: string;
  styleReferenceText?: string;
  extractedStylePrompt?: string;
}

export interface PosterVersion {
  id: string;
  images: string[]; // Array of base64 URLs
  settings: PosterSettings;
  timestamp: number;
}
