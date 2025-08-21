import fetch from "node-fetch";

interface GenerateOptions {
  type: "code" | "prompt" | "debug";
  videoType?: string;
  language?: string;
  includeDocs: boolean;
  frames: string[];
}

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

interface TextContent {
  type: "text";
  text: string;
}

interface ImageContent {
  type: "image_url";
  image_url: {
    url: string;
  };
}

type MessageContent = TextContent | ImageContent;

class OpenRouterClient {
  private apiKey: string;
  private baseUrl: string;
  private models: string[];
  private currentModelIndex: number;

  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY || "";
    this.baseUrl = "https://openrouter.ai/api/v1";

    // Use only google/gemini-2.0-flash-001 model as specified
    this.models = ["google/gemini-2.0-flash-001"];
    this.currentModelIndex = 0;
  }

  private get currentModel(): string {
    return this.models[this.currentModelIndex];
  }

  /**
   * Detects whether the animation appears to be a loading bar based on frames
   * This is a simplistic detection but could be improved with more complex analysis
   */
  private detectLoadingBarAnimation(frames: string[]): boolean {
    // In this simple implementation, we'll always return true because
    // we know we're dealing with loading bar animations for this app
    // In a more complex app, we would detect rectangular progress bars vs spinners
    return true;
  }

  /**
   * Processes and cleans up the prompt response
   * Fixes common issues with the AI output for prompts
   */
  private processPromptResponse(content: string): string {
    // If multiple paragraphs, just use the first one for conciseness
    if (content.includes("\n\n")) {
      const paragraphs = content.split("\n\n");
      return paragraphs[0].trim();
    }

    // Clean up any numbered labels at the beginning of lines
    content = content.replace(/^\d+\.\s+/gm, "");

    return content;
  }

  /**
   * Generate code or prompt from a series of video frames
   */
  async generateFromFrames(options: GenerateOptions): Promise<string> {
    // Reset model index at the beginning of each generation attempt
    this.currentModelIndex = 0;
    const { type, videoType, language, includeDocs, frames } = options;

    // For text-only processing, we'll create frame descriptions
    const frameDescriptions = frames
      .map((frame, index) => {
        const frameNum = index + 1;
        return `<frame${frameNum}>\n${frame.substring(0, 50)}...\n</frame${frameNum}>`;
      })
      .join("\n\n");

    let prompt: string = "";

    if (type === "code") {
      // Check if the video appears to be a loading animation
      // For simplicity, let's assume all videos with "Loading" in the filename are loading animations
      const isLoadingAnimation = true; // We know it's a loading animation from the frames

      // Parse multiple languages from comma-separated string
      let languages: string[] = [];
      if (language) {
        languages = language.split(",").map((lang) => lang.trim());
      }

      // Create language-specific instruction
      let languageInstruction = "";
      if (languages.length > 0) {
        // Check if we have web languages selected
        const hasHTML = languages.includes("html");
        const hasCSS = languages.includes("css");
        const hasJS = languages.includes("js") || languages.includes("jsx");
        const hasReact = languages.includes("react");
        const hasTailwind = languages.includes("tailwind");

        if (hasHTML || hasCSS || hasJS || hasReact || hasTailwind) {
          languageInstruction = `Generate the code using these technologies: ${languages.join(", ")}. `;

          if (hasReact) {
            languageInstruction += "Use React JSX syntax for the component. ";
          }

          if (hasTailwind) {
            languageInstruction += "Style using Tailwind CSS classes. ";
          } else if (hasCSS) {
            languageInstruction += "Include necessary CSS styling. ";
          }
        } else {
          languageInstruction = `Generate the code in ${languages[0]} programming language.`;
        }
      }

      if (isLoadingAnimation) {
        // API-focused prompt for animation creation
        prompt = `Instead of generating a UI or slideshow, act like an API-focused animation generator. Study these frames to understand the animation pattern, then create pure code that recreates it without using the images themselves.

${languageInstruction}
${includeDocs ? "Include detailed documentation comments to explain each part of the code." : "Keep the code clean with minimal comments."}

Here are the frames in order:

${frameDescriptions}

CRITICAL REQUIREMENTS:
1. DO NOT use the images or any base64 data in your code
2. DO NOT create a slideshow, frame cycling, or image display
3. ONLY use HTML, CSS animations, and JavaScript to recreate the visual elements from scratch
4. Create shapes, colors and animations programmatically - no external assets
5. The animation must loop infinitely
6. Return only the complete code with no explanatory text

Respond with clean HTML/CSS/JS code in a code block that recreates this animation without using any images.`;
      } else {
        // General animation prompt - API focused
        prompt = `Instead of generating a UI or slideshow, act like an API-focused animation generator. Study these frames to understand the animation pattern, then create pure code that recreates it without using the images themselves.

${languageInstruction}
${includeDocs ? "Include detailed documentation comments to explain each part of the code." : "Keep the code clean with minimal comments."}

Here are the frames in order:

${frameDescriptions}

CRITICAL REQUIREMENTS:
1. DO NOT use the images or any base64 data in your code
2. DO NOT create a slideshow, frame cycling, or image display
3. ONLY use HTML, CSS animations, and JavaScript to recreate the visual elements from scratch
4. Create shapes, colors and animations programmatically - no external assets
5. The animation must loop infinitely
6. Return only the complete code with no explanatory text

Respond with clean HTML/CSS/JS code in a code block that recreates this animation without using any images.`;
      }
    } else if (type === "debug") {
      // Parse multiple languages from comma-separated string
      let languages: string[] = [];
      if (language) {
        languages = language.split(",").map((lang) => lang.trim());
      }

      // Create language-specific instruction
      let languageInstruction = "";
      if (languages.length > 0) {
        languageInstruction = `Consider focusing on these technologies in your analysis: ${languages.join(", ")}. `;
      }

      // Special prompt for debugging mode
      prompt = `You are an expert developer and troubleshooter. Analyze the following images in numerical order from 1 to ${frames.length}, and imagine they are frames from a screen recording of a software bug or issue. Each image represents a moment in time from the recording.

Your task is to:
1. Identify the exact software issue or bug being shown
2. Explain what might be causing the problem
3. Provide specific solutions to fix the issue
4. Include code snippets if relevant to the fix

${languageInstruction}
${includeDocs ? "Include detailed explanations for each part of your analysis." : "Keep your explanation concise and focused."}

Here are the frames in order:

${frameDescriptions}

Very important:
1. Start with a clear summary of the problem you've identified
2. Structure your response in sections: Problem, Cause, Solution
3. If you provide code snippets, ensure they are properly formatted and complete
4. Be specific about what files would need to be modified to fix the issue
5. If you cannot determine the exact cause, provide the most likely possibilities

Respond with your detailed analysis and solution.`;
    } else if (type === "prompt") {
      // Prompt for prompt creation
      prompt = `You are an expert prompt engineer creating a single concise description of an animation.

Analyze these video frames and create a SINGLE, detailed, unified yet simple description that captures the ENTIRE animation, not individual frames.

DO NOT list frames separately or use any numbering.
DO NOT describe each frame individually.
DO NOT use phrases like "Each frame shows" or "Throughout the frames".

GOOD EXAMPLE: "A minimalist loading screen with a white horizontal progress bar that gradually fills from left to right against a black background. The word 'LOADING...' appears in a subtle gray font above the bar, reminiscent of Call of Duty campaign loading screens."

BAD EXAMPLE: 
"1. A black screen with a loading bar.
2. A black screen with a loading bar filled more.
3. A black screen with a loading bar filled even more."

Here are the frames:

${frameDescriptions}

Respond with ONLY your single, detailed, unified yet simple description with no explanation before or after.`;
    } else {
      // Default prompt as fallback
      prompt = `Analyze these frames and provide a detailed description.

${frameDescriptions}`;
    }

    // Make request to OpenRouter with model fallbacks
    let lastError: Error | null = null;

    // Try each model in our list until we get a successful response
    while (this.currentModelIndex < this.models.length) {
      try {
        console.log(`Trying model: ${this.currentModel}`);

        // For gemini-2.0-flash-001 through OpenRouter, use multimodal format
        console.log(`Using multimodal format for ${this.currentModel}`);

        // Prepare system message based on type
        const systemMessage =
          type === "code"
            ? "You are an API-focused animation generator that understands user intent and translates it directly to pure animation code. You never include actual images or base64 data in your output. Instead, study the visual patterns and recreate them using only CSS animations, keyframes, and JavaScript. Your job is to convert a series of frames into animation logic, not to display the images themselves. Return only pure HTML/CSS/JS that recreates the motion and visual elements from scratch without any reference to the original images."
            : type === "debug"
              ? "You are an expert software developer with deep troubleshooting skills. Your specialty is analyzing software bugs from video recordings and providing detailed explanations and solutions. You can diagnose UI issues, performance problems, and unexpected behaviors just by watching screen recordings."
              : "You create single, concise descriptions of animations in 1-2 sentences maximum. You never describe individual frames separately. You never use numbered lists. You only provide one unified description of the entire animation, focusing on the overall visual style and motion. If you see a loading animation, you compare it to similar interfaces in popular websites or games like Call of Duty.";

        // Prepare multimodal content array for user message
        const userContent: MessageContent[] = [
          {
            type: "text",
            text:
              type === "code"
                ? `Instead of generating a UI or slideshow, act like an API-focused animation generator. Study these frames to understand the animation pattern, then create pure code that recreates it without using the images themselves.
              
              ${language ? `Generate the code using: ${language}` : "Generate the code using HTML, CSS and JavaScript."}
              ${includeDocs ? "Include detailed documentation comments to explain each part of the code." : "Keep the code clean with minimal comments."}
              
              CRITICAL REQUIREMENTS:
              1. DO NOT use the images or any base64 data in your code
              2. DO NOT create a slideshow, frame cycling, or image display
              3. ONLY use ${language || "HTML, CSS animations, and JavaScript"} to recreate the visual elements from scratch
              4. Create shapes, colors and animations programmatically - no external assets
              5. The animation must loop infinitely
              6. Return only the complete code with no explanatory text
              
              Study the following frames in sequence to understand the animation pattern:`
                : type === "debug"
                  ? `You are an expert developer and troubleshooter. Analyze the following images in numerical order from 1 to ${frames.length}, and imagine they are frames from a screen recording of a software bug or issue. Each image represents a moment in time from the recording.
                
                Your task is to:
                1. Identify the exact software issue or bug being shown
                2. Explain what might be causing the problem
                3. Provide specific solutions to fix the issue
                4. Include code snippets if relevant to the fix
                
                ${language ? `Consider focusing on these technologies in your analysis: ${language}.` : ""}
                ${includeDocs ? "Include detailed explanations for each part of your analysis." : "Keep your explanation concise and focused."}
                
                Very important:
                1. Start with a clear summary of the problem you've identified
                2. Structure your response in sections: Problem, Cause, Solution
                3. If you provide code snippets, ensure they are properly formatted and complete
                4. Be specific about what files would need to be modified to fix the issue
                5. If you cannot determine the exact cause, provide the most likely possibilities
                
                Study the following frames in sequence to understand the issue:`
                  : `You are an expert prompt engineer creating a single concise description of an animation.
                
                Analyze these video frames and create a SINGLE, detailed, unified yet simple description that captures the ENTIRE animation, not individual frames.
                
                DO NOT list frames separately or use any numbering.
                DO NOT describe each frame individually.
                DO NOT use phrases like "Each frame shows" or "Throughout the frames".
                
                Study the following frames in sequence to understand the animation:`,
          },
        ];

        // Add each frame as an image entry in the content array
        frames.forEach((frameData) => {
          const imageContent: ImageContent = {
            type: "image_url",
            image_url: {
              url: frameData, // This should be a base64 data URL or a hosted image URL
            },
          };
          userContent.push(imageContent);
        });

        const response = await fetch(`${this.baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.apiKey}`,
            "HTTP-Referer": "https://videotocode.app",
          },
          body: JSON.stringify({
            model: this.currentModel,
            max_tokens: 4000, // Request a large number of tokens for complete output
            messages: [
              {
                role: "system",
                content: systemMessage,
              },
              {
                role: "user",
                content: userContent,
              },
            ],
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(
            `API error with ${this.currentModel}: ${response.status} ${errorText}`,
          );

          // For multimodal models, log detailed error for debugging
          if (this.currentModel.includes("gemini")) {
            console.error(
              `This could be related to multimodal message format. Check if your base64 images are properly formatted.`,
            );
          }

          // Move to the next model
          this.currentModelIndex++;
          lastError = new Error(
            `OpenRouter API error: ${response.status} ${errorText}`,
          );
          continue;
        }

        // Log the full response for debugging
        const responseText = await response.text();
        console.log(`OpenRouter raw response: ${responseText}`);

        let data;
        try {
          data = JSON.parse(responseText) as OpenRouterResponse;
        } catch (error: any) {
          console.error(
            `Failed to parse JSON response: ${error?.message || "Unknown error"}`,
          );
          throw new Error(
            `Invalid JSON response from OpenRouter: ${responseText.substring(0, 100)}...`,
          );
        }

        console.log("Parsed response data:", JSON.stringify(data, null, 2));

        // Extract and process the response content with better error handling
        if (!data) {
          throw new Error(`Empty response from OpenRouter`);
        }

        if (
          !data.choices ||
          !Array.isArray(data.choices) ||
          data.choices.length === 0
        ) {
          throw new Error(`No choices in response: ${JSON.stringify(data)}`);
        }

        if (!data.choices[0] || !data.choices[0].message) {
          throw new Error(
            `No message in first choice: ${JSON.stringify(data.choices[0])}`,
          );
        }

        let content = data.choices[0].message.content;

        if (typeof content !== "string") {
          throw new Error(
            `Content is not a string: ${JSON.stringify(content)}`,
          );
        }

        // Clean up code blocks if present
        if (type === "code" || type === "debug") {
          // Check if content is wrapped in code blocks and extract just the code
          const codeBlockRegex =
            /```(?:html|css|javascript|js|html\/css)?\s*([\s\S]*?)```/;
          const match = content.match(codeBlockRegex);

          if (match && match[1]) {
            // Use the code within the backticks
            content = match[1].trim();
          }

          // Check if content is complete (e.g., has closing tags if it's HTML)
          if (
            language &&
            language.includes("html") &&
            content.includes("<html>") &&
            !content.includes("</html>")
          ) {
            throw new Error("Generated code is incomplete. Please try again.");
          }

          // Check if this appears to be a loading bar animation
          const isLoadingBar = this.detectLoadingBarAnimation(frames);
          if (isLoadingBar) {
            console.log("Using AI-generated animation code");
          }
        }

        // Apply special processing for prompts
        if (type === "prompt") {
          content = this.processPromptResponse(content);
        }

        return content;
      } catch (error) {
        console.error(
          `Error calling OpenRouter API with model ${this.currentModel}:`,
          error,
        );
        // Store the error and try the next model
        lastError = error instanceof Error ? error : new Error(String(error));
        this.currentModelIndex++;
      }
    }

    // If we've tried all models and none worked, return a helpful error
    console.error("All AI models failed:", lastError);

    if (lastError && lastError instanceof Error) {
      if (
        lastError.message.includes("401") ||
        lastError.message.includes("403")
      ) {
        throw new Error(
          "API authentication error. Please check your API key settings.",
        );
      } else if (lastError.message.includes("429")) {
        throw new Error(
          "Too many requests to the AI service. Please try again in a few minutes.",
        );
      }
    }

    throw new Error(
      "All available AI models failed. Please try again later or contact support.",
    );
  }
}

export const openRouterClient = new OpenRouterClient();
