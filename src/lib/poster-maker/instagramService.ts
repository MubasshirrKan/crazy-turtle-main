
import { InstagramConfig, CloudinaryConfig } from "./types";
import { uploadToCloudinary } from "./cloudinaryService";

/**
 * Posts to Instagram. If Cloudinary config is provided, it handles the 
 * required public URL upload automatically.
 */
export const postToInstagram = async (
  imageSource: string, 
  caption: string, 
  config: InstagramConfig,
  cloudinaryConfig?: CloudinaryConfig
): Promise<string> => {
  if (!config.userId || !config.accessToken) {
    throw new Error("Instagram connectivity is not configured.");
  }

  let publicUrl = imageSource;

  // If it's a Base64 image, we MUST upload it to Cloudinary first
  if (imageSource.startsWith('data:')) {
    if (!cloudinaryConfig) {
      throw new Error("Instagram requires a public URL. Please configure Cloudinary in the Connections page to enable automatic Base64 uploading.");
    }
    publicUrl = await uploadToCloudinary(imageSource, cloudinaryConfig);
  }

  const { userId, accessToken } = config;

  // 1. Create Media Container
  const containerResponse = await fetch(`https://graph.facebook.com/v19.0/${userId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_url: publicUrl,
      caption: caption,
      access_token: accessToken
    })
  });

  const containerData = await containerResponse.json();
  if (containerData.error) throw new Error(`Instagram Container Error: ${containerData.error.message}`);

  const creationId = containerData.id;

  // 1.5 Polling: Wait for container to be READY (Instagram processes images asynchronously)
  let status = "IN_PROGRESS";
  let attempts = 0;
  const maxAttempts = 10; // 30 seconds max
  
  while (status !== "FINISHED" && attempts < maxAttempts) {
    attempts++;
    await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3 seconds
    
    const statusResponse = await fetch(`https://graph.facebook.com/v19.0/${creationId}?fields=status_code&access_token=${accessToken}`);
    const statusData = await statusResponse.json();
    
    if (statusData.status_code) {
        status = statusData.status_code;
        if (status === "ERROR") {
            throw new Error(`Instagram processing failed: ${statusData.status_message || "Unknown processing error"}`);
        }
    }
  }

  if (status !== "FINISHED") {
    throw new Error("Instagram is taking too long to process the image. Please try publishing again in a moment.");
  }

  // 2. Publish Media
  const publishResponse = await fetch(`https://graph.facebook.com/v19.0/${userId}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creation_id: creationId,
      access_token: accessToken
    })
  });

  const publishData = await publishResponse.json();
  if (publishData.error) throw new Error(`Instagram Publish Error: ${publishData.error.message}`);

  return publishData.id;
};
