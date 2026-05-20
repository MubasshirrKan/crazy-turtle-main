import { LinkedInConfig } from "./types";

const base64ToBlob = (base64: string): Blob => {
  const parts = base64.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const b64Data = parts[1];
  
  if (typeof window !== 'undefined') {
    const raw = window.atob(b64Data);
    const uInt8Array = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; ++i) uInt8Array[i] = raw.charCodeAt(i);
    return new Blob([uInt8Array], { type: contentType });
  } else {
    const buffer = Buffer.from(b64Data, 'base64');
    return new Blob([buffer], { type: contentType });
  }
};

/**
 * Posts a single image to LinkedIn using the 3-step upload process.
 */
export const postToLinkedIn = async (base64Image: string, caption: string, config: LinkedInConfig): Promise<string> => {
  if (!config.personId || !config.accessToken) {
    throw new Error("LinkedIn connectivity is not configured.");
  }

  const { personId, accessToken } = config;
  const blob = base64ToBlob(base64Image);

  // Step 1: Register the upload
  const registerResponse = await fetch('https://api.linkedin.com/v2/assets?action=registerUpload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      registerUploadRequest: {
        recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
        owner: personId,
        serviceRelationships: [
          {
            relationshipType: "OWNER",
            identifier: "urn:li:userGeneratedContent"
          }
        ]
      }
    })
  });

  const registerData = await registerResponse.json();
  if (!registerResponse.ok) throw new Error(`LinkedIn Register Failed: ${registerData.message || 'Unknown error'}`);

  const uploadUrl = registerData.value.uploadMechanism["com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"].uploadUrl;
  const assetUrn = registerData.value.asset;

  // Step 2: Upload the binary image
  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'image/png'
    },
    body: blob
  });

  if (!uploadResponse.ok) throw new Error("LinkedIn Image Upload Failed");

  // Step 3: Create the post
  const postResponse = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0'
    },
    body: JSON.stringify({
      author: personId,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          "shareCommentary": {
            "text": caption
          },
          "shareMediaCategory": "IMAGE",
          "media": [
            {
              "status": "READY",
              "description": {
                "text": "Poster Maker Design"
              },
              "media": assetUrn
            }
          ]
        }
      },
      "visibility": {
        "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"
      }
    })
  });

  const postData = await postResponse.json();
  if (!postResponse.ok) throw new Error(`LinkedIn Post Failed: ${postData.message || 'Unknown error'}`);

  return postData.id;
};