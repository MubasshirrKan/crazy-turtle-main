
import { FacebookConfig } from "./types";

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
 * Resolves a Page Access Token from a User Access Token if needed.
 */
const getPageAccessToken = async (pageId: string, token: string): Promise<string> => {
  try {
    const response = await fetch(`https://graph.facebook.com/v19.0/me/accounts?access_token=${token}`);
    const data = await response.json();
    if (data.data) {
      const page = data.data.find((p: any) => p.id === pageId);
      if (page) return page.access_token;
    }
  } catch (e) {
    console.error("Failed to resolve Page Token", e);
  }
  return token; // Fallback to original
};

/**
 * Posts a single image to a Facebook Page.
 */
export const postSingleImageToFacebook = async (base64Image: string, caption: string, config: FacebookConfig): Promise<string> => {
  if (!config.pageId || !config.accessToken) {
    throw new Error("Facebook connectivity is not configured.");
  }

  const { pageId, accessToken } = config;
  
  // Attempt to resolve Page Token if the user provided a User Token
  const resolvedToken = await getPageAccessToken(pageId, accessToken);
  
  const blob = base64ToBlob(base64Image);
  const formData = new FormData();
  formData.append('source', blob);
  formData.append('message', caption);
  formData.append('access_token', resolvedToken);

  const response = await fetch(
    `https://graph.facebook.com/v19.0/${pageId}/photos`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const result = await response.json();
  
  if (result.error) {
    let errorMsg = result.error.message;
    if (result.error.code === 200 || result.error.message.includes('publish_actions')) {
      errorMsg = "Facebook Permission Error: You are likely using a User Access Token. Please ensure you use a 'Page Access Token' with 'pages_manage_posts' permission. We tried to resolve it automatically but failed.";
    }
    throw new Error(errorMsg);
  }
  
  return result.id;
};
