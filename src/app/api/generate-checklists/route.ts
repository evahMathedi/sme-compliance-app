import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import OpenAI from "openai";
import {
  GenerateChecklistRequestSchema,
  GeneratedChecklistSchema,
} from "@/types/schemas/checklist";

function getSupabaseClient(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    // Allow tests to run without auth
    if (process.env.NODE_ENV === "test") {
      return createClient(); // no token
    }
    throw new Error("Missing or invalid Authorization header");
  }

  const token = authHeader.slice(7);
  return createClient(token);
}

export async function POST(req: Request) {
  try {
    const supabase = getSupabaseClient(req);
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    // 2️⃣ Verify logged-in user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 3️⃣ Parse and validate request body
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const parsedRequest = GenerateChecklistRequestSchema.safeParse(rawBody);
    if (!parsedRequest.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsedRequest.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { regulationText } = parsedRequest.data;

    // 4️⃣ Call OpenAI to generate checklist
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a compliance assistant for small business owners in South Africa. 
Your role is to read and simplify legal or regulatory text into plain, actionable steps that an SME can understand and follow.
Instructions:
1. Write a short plain-English summary (3–4 sentences) explaining what this regulation is about and why it matters to an SME.  
2. Create a clear, numbered checklist of actions the SME must take to comply.  
   - Each action should be a single sentence.  
   - Avoid jargon.  
   - Include deadlines or penalties if applicable.  
3. If sector-specific, mention the sectors affected.  
4. If it doesn’t apply to SMEs, say so clearly.
Return ONLY valid JSON in this format:
{
  "summary": "short plain-language summary of the regulation",
  "items": [
    {"task": "clear, actionable step", "done": false}
  ]
}`,
        },
        { role: "user", content: regulationText },
      ],
      temperature: 0.2,
      response_format: { type: "json_object" },
    });

    const messageContent = completion.choices[0]?.message?.content;
    if (!messageContent) {
      throw new Error("Empty response from model");
    }

    // 5️⃣ Parse and validate AI output
    let parsedAIResponse: unknown;
    try {
      parsedAIResponse = JSON.parse(messageContent);
    } catch {
      return NextResponse.json(
        { success: false, error: "AI returned invalid JSON" },
        { status: 500 }
      );
    }

    const validatedAI = GeneratedChecklistSchema.safeParse(parsedAIResponse);
    if (!validatedAI.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            validatedAI.error.errors[0]?.message ??
            "Invalid checklist structure from AI",
        },
        { status: 422 }
      );
    }

    const { summary, items } = validatedAI.data;

    // 6️⃣ Insert checklist into Supabase
    const { data, error } = await supabase
      .from("checklists")
      .insert([
        {
          title: summary.slice(0, 60) || "New Checklist",
          summary,
          items,
          user_id: user.id,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Supabase insert error:", error.message);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    // 7️⃣ Success
    return NextResponse.json(
      { success: true, checklist: data },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Error generating checklist:", err.message);
    return NextResponse.json(
      { success: false, error: "Failed to generate checklist" },
      { status: 500 }
    );
  }
}
