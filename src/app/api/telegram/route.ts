import { Telegraf, Markup } from 'telegraf';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generatePosters, generateCaption, suggestPosterIdeas, analyzeStyleFromImage, PosterIdea } from '@/lib/poster-maker/geminiService';
import { postSingleImageToFacebook } from '@/lib/poster-maker/facebookService';
import { postToInstagram } from '@/lib/poster-maker/instagramService';
import { postToLinkedIn } from '@/lib/poster-maker/linkedinService';
import { AspectRatio, Resolution, Language } from '@/lib/poster-maker/types';

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyBjtuI-8Psxm5NQquGE0dIXn7gu3Ots2vg";

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const settings = await prisma.settings.findFirst();
    if (!settings?.telegramBotToken) {
      return NextResponse.json({ error: 'Telegram Bot Token not configured in Admin' }, { status: 400 });
    }

    const bot = new Telegraf(settings.telegramBotToken);
    const body = await req.json();
    const updateId = body.update_id;

    if (updateId) {
      // Deduplication: Check if we already processed this update
      const existing = await prisma.telegramUpdate.findUnique({
        where: { updateId: BigInt(updateId) }
      });
      
      if (existing) {
        console.log(`DEBUG: Skipping already processed update: ${updateId}`);
        return NextResponse.json({ ok: true, handled: 'duplicate' });
      }

      // Mark as processed immediately
      await prisma.telegramUpdate.create({
        data: { updateId: BigInt(updateId) }
      }).catch(e => console.error("DEBUG: Update tracking error:", e));
    }

    // Verification Middleware helper
    const isAuthorized = (ctx: any) => {
      if (!settings.telegramAllowedUserId) return true;
      return ctx.from?.id.toString() === settings.telegramAllowedUserId;
    };

    bot.start((ctx) => {
      if (!isAuthorized(ctx)) return ctx.reply(`Unauthorized. Your ID: ${ctx.from?.id}`);
      ctx.reply('🐢 Welcome to Crazy Turtle Bot! Send me a prompt to generate a professional marketing poster or upload an image as a reference.');
    });

    bot.on('photo', async (ctx) => {
      if (!isAuthorized(ctx)) return;
      
      const photo = ctx.message.photo[ctx.message.photo.length - 1]; // Get highest resolution
      const fileLink = await bot.telegram.getFileLink(photo.file_id);
      const userPrompt = ctx.message.caption || "";

      const response = await fetch(fileLink.href);
      const arrayBuffer = await response.arrayBuffer();
      const base64 = `data:image/jpeg;base64,${Buffer.from(arrayBuffer).toString('base64')}`;
      const pendingId = `img_${Math.random().toString(36).substr(2, 9)}`;

      await prisma.generatedPoster.create({
        data: {
          id: pendingId,
          imageUrl: base64,
          caption: userPrompt || "General Marketing"
        }
      });

      await ctx.reply("📸 Image received! What would you like to do?", 
        Markup.inlineKeyboard([
          [Markup.button.callback("💡 Generate Ideas", `ideasflow_${pendingId}`)],
          [Markup.button.callback("🎨 Copy Style", `styleref_${pendingId}`)],
          [Markup.button.callback("📝 Caption & Post", `capgen_${pendingId}`)]
        ])
      );
    });

    bot.on('text', async (ctx) => {
      if (!isAuthorized(ctx)) return;
      if (!ctx.message || !ctx.message.text || ctx.message.text.startsWith('/')) return;

      const userPrompt = ctx.message.text;
      console.log(`DEBUG: Text prompt received from ${ctx.from?.id}: ${userPrompt}`);
      
      // Check for locked style reference
      let styleRefText = undefined;
      const userStyleRefs = (global as any).userStyleRefs;
      
      if (userStyleRefs && userStyleRefs[ctx.from!.id]) {
        const styleRefId = userStyleRefs[ctx.from!.id];
        const poster = await prisma.generatedPoster.findUnique({ where: { id: styleRefId } });
        if (poster) {
          await ctx.reply("🎨 Analyzing style reference DNA...");
          try {
            styleRefText = await analyzeStyleFromImage(poster.imageUrl);
            console.log("DEBUG: Style analysis complete.");
          } catch (err) {
            console.error("DEBUG: Style analysis failed:", err);
          }
        }
        delete userStyleRefs[ctx.from!.id];
      }

      await ctx.reply("🚀 Direct Generation: Architecting your vision based on prompt...");
      await generatePosterAction(ctx, userPrompt, null, settings, undefined, styleRefText);
    });

    bot.on('callback_query', async (ctx: any) => {
      if (!isAuthorized(ctx)) return;
      const data = ctx.callbackQuery.data;

      if (data.startsWith('ideasflow_')) {
        const pendingId = data.replace('ideasflow_', '');
        const services = await prisma.service.findMany({ where: { isActive: true } });
        const serviceButtons = services.map(s => [
          Markup.button.callback(s.title, `svc_${pendingId}_${s.id}`)
        ]);

        await ctx.reply("🎯 Which service would you like to target with this poster?", 
          Markup.inlineKeyboard(serviceButtons)
        );
        return;
      }

      if (data.startsWith('svc_')) {
        const parts = data.split('_');
        const pendingId = `${parts[1]}_${parts[2]}`;
        const serviceId = parseInt(parts[3]);

        await ctx.answerCbQuery("Generating targeted ideas...");
        
        const poster = await prisma.generatedPoster.findUnique({ where: { id: pendingId } });
        const service = await prisma.service.findUnique({ where: { id: serviceId } });

        if (!poster || !service) return ctx.reply("❌ Error: Session expired or service not found.");

        const serviceDetails = `Service: ${service.title}\nDescription: ${service.description}\nBenefits: ${service.bullets.join(', ')}`;
        
        // Pass the stored caption as userPrompt
        const result = await suggestPosterIdeas(poster.imageUrl, serviceDetails, poster.caption);
        const { ideas, visualDNA } = result;

        await prisma.generatedPoster.update({
          where: { id: pendingId },
          data: { ideasJson: JSON.stringify({ ideas, visualDNA }) }
        });

        let fullMessage = `✨ *Brainstorming Results* ✨\n🎯 *Service:* ${service.title}\n\n`;
        
        const buttons = [];
        for (let i = 0; i < ideas.length; i++) {
          const idea = ideas[i];
          fullMessage += `💡 *${i + 1}. ${idea.theme}*\n🪝 *Headline:* ${idea.hook}\n📝 *Subheadline:* ${idea.subheadline}\n🚀 *CTA:* ${idea.cta}\n\n`;
          buttons.push([Markup.button.callback(`🚀 Generate ${idea.theme}`, `applyidea_${pendingId}_${i}`)]);
        }

        await ctx.reply(fullMessage, {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard(buttons)
        });
        return;
      }

      if (data.startsWith('applyidea_')) {
        const parts = data.split('_');
        const pendingId = `${parts[1]}_${parts[2]}`;
        const index = parseInt(parts[3]);
        
        const poster = await prisma.generatedPoster.findUnique({ where: { id: pendingId } });
        if (!poster || !poster.ideasJson) return ctx.reply("❌ Error: Session expired.");

        const { ideas, visualDNA } = JSON.parse(poster.ideasJson);
        const idea = ideas[index];

        await ctx.answerCbQuery(`Architecting: ${idea.theme}`);
        
        // Assemble professional caption
        const finalCaption = `${idea.hook}\n${idea.subheadline}\n\n${idea.copy}\n\n${idea.cta} #CrazyTurtle`;

        // Inject hook and subheadline into prompt
        let finalPrompt = idea.prompt.replace('[INSERT HOOK HERE]', idea.hook);
        finalPrompt = finalPrompt.replace('[INSERT SUBHEADLINE HERE]', idea.subheadline);

        // INCLUDE USER ORIGINAL INSTRUCTIONS
        if (poster.caption && poster.caption !== "General Marketing") {
          finalPrompt += `\n\nUSER ORIGINAL INSTRUCTIONS TO INCORPORATE: ${poster.caption}`;
        }

        await generatePosterAction(ctx, finalPrompt, null, settings, finalCaption, visualDNA);
        return;
      }

      if (data.startsWith('styleref_')) {
        const pendingId = data.replace('styleref_', '');
        await ctx.answerCbQuery("Style reference locked!");
        await ctx.reply("🎨 Style analyzed! Now send me a prompt, and I will generate a new poster based on this visual DNA.");
        (global as any).userStyleRefs = (global as any).userStyleRefs || {};
        (global as any).userStyleRefs[ctx.from!.id] = pendingId;
        return;
      }

      if (data.startsWith('capgen_')) {
        const pendingId = data.replace('capgen_', '');
        await ctx.answerCbQuery("Generating AI Caption...");
        const poster = await prisma.generatedPoster.findUnique({ where: { id: pendingId } });
        if (!poster) return ctx.reply("❌ Error: Image data expired.");

        try {
          const ai = new GoogleGenerativeAI(GEMINI_API_KEY);
          const model = ai.getGenerativeModel({ model: "gemini-3-flash-preview" });
          const result = await model.generateContent([
            "Generate a professional, engaging social media caption for this image in the style of 'Crazy Turtle' (Marketing Genie). Include 3 relevant hashtags.",
            { inlineData: { data: poster.imageUrl.split(',')[1], mimeType: "image/jpeg" } }
          ]);
          const caption = result.response.text();
          await prisma.generatedPoster.update({ where: { id: pendingId }, data: { caption } });
          await ctx.reply(`✨ *AI Generated Caption:*\n\n${caption}`, {
            parse_mode: 'Markdown',
            ...Markup.inlineKeyboard([
              [Markup.button.callback('🚀 Post to All Socials', `post_all_${pendingId}`)],
              [
                Markup.button.callback('FB', `post_fb_${pendingId}`),
                Markup.button.callback('IG', `post_ig_${pendingId}`),
                Markup.button.callback('LI', `post_li_${pendingId}`)
              ]
            ])
          });
        } catch (e: any) { ctx.reply("❌ Caption generation failed: " + e.message); }
        return;
      }

      const parts = data.split('_');
      const action = parts[0];
      const platform = parts[1];
      const realId = parts.slice(2).join('_');
      const realPlatform = platform;

      await ctx.answerCbQuery(`Processing ${realPlatform} post...`);
      console.log(`DEBUG: Callback Action: ${action}, Platform: ${realPlatform}, ID: ${realId}`);
      
      const poster = await prisma.generatedPoster.findUnique({ where: { id: realId } }).catch(e => {
          console.error("DEBUG: Prisma FindUnique Error:", e);
          return null;
      });

      if (!poster) {
          console.error(`DEBUG: Poster with ID ${realId} NOT FOUND in database.`);
          return ctx.reply(`❌ Error: Poster data not found (${realId}). Please try uploading/generating again.`);
      }

      const configs = {
        facebook: { pageId: settings.fbPageId, accessToken: settings.fbAccessToken },
        instagram: { userId: settings.igUserId, accessToken: settings.igAccessToken },
        linkedin: { personId: settings.liPersonId, accessToken: settings.liAccessToken },
        cloudinary: { cloudName: settings.cloudinaryCloudName, uploadPreset: settings.cloudinaryUploadPreset }
      };

      const results = [];
      const errors = [];

      try {
        if (realPlatform === 'fb' || realPlatform === 'all') {
          if (configs.facebook.pageId && configs.facebook.accessToken) {
            try {
              await postSingleImageToFacebook(poster.imageUrl, poster.caption, configs.facebook as any);
              results.push("Facebook ✅");
            } catch (e: any) { errors.push(`FB: ${e.message}`); }
          } else if (realPlatform !== 'all') errors.push("Facebook not configured");
        }

        if (realPlatform === 'ig' || realPlatform === 'all') {
          if (configs.instagram.userId && configs.instagram.accessToken && configs.cloudinary.cloudName && configs.cloudinary.uploadPreset) {
            try {
              await postToInstagram(poster.imageUrl, poster.caption, configs.instagram as any, configs.cloudinary as any);
              results.push("Instagram ✅");
            } catch (e: any) { errors.push(`IG: ${e.message}`); }
          } else if (realPlatform !== 'all') {
              let detail = "";
              if (!configs.instagram.userId) detail += " [IG User ID missing]";
              if (!configs.instagram.accessToken) detail += " [IG Token missing]";
              if (!configs.cloudinary.cloudName) detail += " [Cloudinary Name missing]";
              if (!configs.cloudinary.uploadPreset) detail += " [Upload Preset missing]";
              errors.push("Instagram or Cloudinary not configured" + detail);
          }
        }

        if (realPlatform === 'li' || realPlatform === 'all') {
          if (configs.linkedin.personId && configs.linkedin.accessToken) {
            try {
              await postToLinkedIn(poster.imageUrl, poster.caption, configs.linkedin as any);
              results.push("LinkedIn ✅");
            } catch (e: any) { errors.push(`LI: ${e.message}`); }
          } else if (realPlatform !== 'all') errors.push("LinkedIn not configured");
        }

        const msg = (results.length ? `Posted successfully to:\n${results.join('\n')}\n` : '') + 
                    (errors.length ? `\nErrors:\n${errors.join('\n')}` : '');
        ctx.reply(msg || "No platforms were configured for posting.");
      } catch (err: any) { ctx.reply("❌ Posting failed: " + err.message); }
    });

    async function generatePosterAction(ctx: any, prompt: string, styleRefImage: string | null, settings: any, customCaption?: string, styleRefText?: string) {
      // Last-Request-Wins Lock: Silent abort
      const timestamp = Date.now();
      (global as any).userLastRequest = (global as any).userLastRequest || {};
      (global as any).userLastRequest[ctx.from!.id] = timestamp;

      await ctx.reply(styleRefText ? "🎨 Translating reference DNA into architectural design..." : "🎨 Architecting your vision... please wait a moment.");

      const models = ["gemini-3-pro-image-preview", "gemini-2.5-flash-image", "imagen-3.0-generate-002"];
      let lastError = "";
      let version = null;
      let successfulModel = "";

      try {
        for (let i = 0; i < models.length; i++) {
          const currentModel = models[i];
          
          for (let attempt = 1; attempt <= 2; attempt++) {
            // Check if this request has been superceded by a newer one
            if ((global as any).userLastRequest[ctx.from!.id] !== timestamp) {
                console.log("DEBUG: Silently aborting stale generation.");
                return;
            }

            try {
              const posterSettings = {
                prompt: `${prompt}`,
                negativePrompt: 'flat layout, hard shadows, cluttered UI, messy text, low quality, mixed fonts, script fonts, handwritten text',
                styleDescription: `Premium Marketing Agency presentation style. 
                Editorial minimalism with a center-weighted composition. 
                Typography: CONSISTENT, bold, modern geometric sans-serif throughout. 
                Accent: At least one keyword rendered in pure white (#FFFFFF) on a high-contrast dark accent block.
                Layers: 4-layer depth system (Background Type -> Blurry Supporting Subjects -> Sharp Primary Subject -> Floating Shadows). 
                Lighting: Soft front lighting with a subtle glow around the main subject. 
                Background: Clean light neutral with a subtle depth gradient.`,
                colorTheme: 'Editorial Light Mode with White Accents',
                ratio: AspectRatio.SQUARE,
                resolution: Resolution.ULTRA,
                posterCount: 1,
                autoEnhance: true,
                language: Language.ENGLISH,
                styleReferenceImage: null, // Always text-based now
                styleReferenceText: styleRefText,
                referenceImages: [],
                socialConfigs: {
                  facebook: { pageId: settings.fbPageId || '', accessToken: settings.fbAccessToken || '' },
                  instagram: { userId: settings.igUserId || '', accessToken: settings.igAccessToken || '' },
                  linkedin: { personId: settings.liPersonId || '', accessToken: settings.liAccessToken || '' },
                  cloudinary: { cloudName: settings.cloudinaryCloudName || '', uploadPreset: settings.cloudinaryUploadPreset || '' }
                }
              };

              console.log(`DEBUG: Attempting ${currentModel} (Attempt ${attempt})`);
              version = await generatePosters(posterSettings as any, currentModel);
              
              // Verify we are STILL the active request before proceeding
              if ((global as any).userLastRequest[ctx.from!.id] !== timestamp) return;

              successfulModel = currentModel;
              break; 
            } catch (err: any) {
              lastError = err.message;
              console.error(`DEBUG: ${currentModel} Attempt ${attempt} failed:`, lastError);
              
              // Only notify user if BOTH attempts of a model failed AND we are still active
              if (attempt === 2 && i < models.length - 1 && (global as any).userLastRequest[ctx.from!.id] === timestamp) {
                  await ctx.reply(`⚠️ ${currentModel} failed. Trying ${models[i+1]}...`);
              }
              
              if (i === models.length - 1 && attempt === 2 && (global as any).userLastRequest[ctx.from!.id] === timestamp) {
                 let errorMsg = `❌ *All Generation Models Failed*\n\nFinal Error (${currentModel}): ${lastError}`;
                 return ctx.reply(errorMsg, { parse_mode: 'Markdown' });
              }
            }
          }
          if (version) break; 
        }

        if (!version || (global as any).userLastRequest[ctx.from!.id] !== timestamp) return;
        
        let caption = customCaption;
        if (!caption) {
          caption = await generateCaption(version, 0).catch(e => {
              console.error("DEBUG: generateCaption error:", e);
              return "Bring your imagination to reality with Crazy Turtle! #design #marketing #CrazyTurtle";
          });
        }

        const imgBase64 = version.images[0];
        const buffer = Buffer.from(imgBase64.split(',')[1], 'base64');

        // Save to DB (WAIT for completion before showing buttons)
        await prisma.generatedPoster.create({
          data: { id: version.id, imageUrl: imgBase64, caption: caption! }
        });

        await ctx.replyWithPhoto({ source: buffer }, {
          caption: `✅ *Success! Generated by ${successfulModel}*\n\n✨ *4K Square Masterpiece Edition*\n\n${caption!.substring(0, 1000)}`,
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard([
            [Markup.button.callback('🚀 Post to All Socials', `post_all_${version.id}`)],
            [
              Markup.button.callback('FB', `post_fb_${version.id}`),
              Markup.button.callback('IG', `post_ig_${version.id}`),
              Markup.button.callback('LI', `post_li_${version.id}`)
            ]
          ])
        });

        // Final confirmation message
        await ctx.reply("🔒 All background generation tasks for this request have been safely terminated.");
      } catch (err: any) {
        console.error("DEBUG: Global Bot Error:", err);
        if ((global as any).userLastRequest[ctx.from!.id] === timestamp) {
          ctx.reply(`❌ *Generation Error*\n\nDetail: ${err.message}`, { parse_mode: 'Markdown' });
        }
      }
    }

    await bot.handleUpdate(body);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("Telegram Webhook Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}