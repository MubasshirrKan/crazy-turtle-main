import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { PRESET_SERVICES_CONTEXT, COMPANY_ABOUT, SERVICES } from '@/lib/service-context';

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyBjtuI-8Psxm5NQquGE0dIXn7gu3Ots2vg";

export async function POST(req: Request) {
  try {
    const { message, files, userName, userEmail, userPhone } = await req.json();
    const ip = req.headers.get('x-forwarded-for') || 'unknown';

    // 1. Check 12hr Limit
    const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);
    const recentUsage = await prisma.chatLimit.findFirst({
        where: {
            userId: ip,
            lastUsed: { gte: twelveHoursAgo }
        }
    });

    if (recentUsage) {
        return NextResponse.json({ 
            error: "You've reached your usage limit for now. Please come back in a few hours!" 
        }, { status: 429 });
    }

    // 2. Get Site Context (Static)
    const siteContext = `
        Company Name: Crazy Turtle
        About: ${COMPANY_ABOUT}
        Available Services (Service ID & Title):
        ${PRESET_SERVICES_CONTEXT}
    `;

    // 3. Initialize Gemini
    const genAI = new GoogleGenerativeAI(API_KEY);
    
    // Using gemini-3-flash-preview for the latest speed and performance enhancements
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `
        ACT AS: An elite project consultant and strategist for "Crazy Turtle", a 360-degree marketing agency.
        
        PROJECT KNOWLEDGE BASE (OUR SERVICES):
        ${siteContext}

        USER'S INPUT:
        - Message: "${message}"
        - Files: ${files && files.length > 0 ? "User has attached " + files.length + " PDF document(s) for analysis." : "No files attached."}

        OBJECTIVE:
        Examine the user's message and any data from attached PDF files. Determine their business needs, project scope, and how Crazy Turtle can best help them.

        STRICT INSTRUCTIONS:
        1. "isMeaningful": Set to true ONLY if the input is a legitimate project inquiry, business question, or request for services. Set to false for gibberish, greetings without context, spam, or harmful content.
        2. "clientGoal": Synthesize a professional summary of what the client is trying to achieve.
        3. "whatWeServe": Detail a customized strategy using SPECIFIC services from our knowledge base above. Explain HOW we will execute it.
        4. "whyUs": Provide a persuasive, project-specific reason why Crazy Turtle is the ideal partner for this particular goal.
        5. "suggestedServices": Select 1-3 most relevant service IDs. Return ONLY the "id" and "estimatedCost" for each.

        RESPONSE FORMAT:
        You MUST respond ONLY with a valid JSON object. Do not include markdown blocks or extra text.
        {
          "isMeaningful": boolean,
          "analysis": {
            "clientGoal": "string",
            "whatWeServe": "string",
            "whyUs": "string",
            "suggestedServices": [
              {
                "id": number,
                "estimatedCost": "price range"
              }
            ]
          }
        }
    `;

    const parts: any[] = [{ text: prompt }];

    // Add files if any
    if (files && files.length > 0) {
        for (const file of files) {
            if (file.data) {
                const base64Data = file.data.split(',')[1];
                parts.push({
                    inlineData: {
                        data: base64Data,
                        mimeType: file.type || "image/jpeg"
                    }
                });
            }
        }
    }

    const result = await model.generateContent(parts);
    const responseText = result.response.text();
    
    // Clean JSON response (Gemini sometimes adds markdown blocks)
    const cleanedJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let analysisResult;
    try {
        analysisResult = JSON.parse(cleanedJson);
    } catch (parseError) {
        console.error("Failed to parse AI response:", responseText);
        return NextResponse.json({ 
            error: "The AI returned an invalid response format. Please try again.",
            details: "JSON Parse Error" 
        }, { status: 500 });
    }

    // 4. Map Service IDs to Full Service Details
    if (analysisResult.isMeaningful && analysisResult.analysis && analysisResult.analysis.suggestedServices) {
        analysisResult.analysis.suggestedServices = analysisResult.analysis.suggestedServices.map((s: any) => {
            const service = SERVICES.find(sv => sv.id === s.id);
            if (service) {
                return {
                    ...s,
                    name: service.title,
                    category: service.category,
                    features: service.features
                };
            }
            return s;
        });
    }

    // 5. Handle Not Meaningful
    if (!analysisResult.isMeaningful) {
        return NextResponse.json({ 
            error: "I couldn't identify a project goal from your message. Could you please provide more details about what you'd like to achieve with Crazy Turtle?" 
        });
    }

    // 5. Save to History if meaningful
    await prisma.chatHistory.create({
        data: {
            userId: ip,
            userName,
            userEmail,
            userPhone,
            userGoal: message,
            analysisResult: JSON.stringify(analysisResult.analysis),
            isMeaningful: true,
            files: files.map((f: any) => f.name)
        }
    });

    // 6. Update Limit
    await prisma.chatLimit.upsert({
        where: { userId: ip },
        update: { lastUsed: new Date() },
        create: { userId: ip, lastUsed: new Date() }
    });

    return NextResponse.json(analysisResult);

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ 
        error: "Failed to process your request. Please try again later."
    }, { status: 500 });
  }
}
