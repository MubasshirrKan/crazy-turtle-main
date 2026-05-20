
import { CloudinaryConfig } from "./types";

/**
 * Uploads a Base64 image to Cloudinary and returns the public secure URL.
 */
export const uploadToCloudinary = async (base64Image: string, config: CloudinaryConfig): Promise<string> => {
  if (!config.cloudName || !config.uploadPreset) {
    throw new Error("Cloudinary is not configured. Please add your Cloud Name and Upload Preset in Connections.");
  }

  const formData = new FormData();
  formData.append('file', base64Image);
  formData.append('upload_preset', config.uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const data = await response.json();
  if (data.error) throw new Error(`Cloudinary Error: ${data.error.message}`);
  
  return data.secure_url;
};
