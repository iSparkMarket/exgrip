
import { GoogleGenAI, FunctionDeclaration, Type, GenerateContentResponse, Chat } from '@google/genai';
import { Material, ThreadSize } from '../types';
import { MATERIAL_SUFFIXES, THREAD_SIZE_MAPPING, PRODUCT_PREFIX } from '../constants';

/**
 * Builds an Exgrip Y adapter item code based on thread size and material.
 * @param threadSize The thread size (e.g., 'M20').
 * @param material The material (e.g., 'Nickel Plated Brass').
 * @returns The generated Exgrip item code or an error message.
 */
function buildExgripCode(threadSize: ThreadSize, material: Material): string {
  const threadCode = THREAD_SIZE_MAPPING[threadSize];
  const materialSuffix = MATERIAL_SUFFIXES[material];

  if (!threadCode || !materialSuffix) {
    return 'Error: Invalid thread size or material provided.';
  }

  // YADP-[ENTRY][EXIT1][EXIT2].[MATERIAL]
  // For a standard Y adapter, assume 1 Male Entry and 2 Female Exits, all of the same thread size.
  return `${PRODUCT_PREFIX}-${threadCode}${threadCode}${threadCode}${materialSuffix}`;
}

/**
 * Define the function declaration for Gemini API.
 * Exported so App.tsx can use it for chat initialization.
 */
export const generateExgripCodeFunctionDeclaration: FunctionDeclaration = {
  name: 'generateExgripCode',
  description: 'Generates an Exgrip Y adapter item code based on specified thread size and material.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      threadSize: {
        type: Type.STRING,
        description: 'The thread size for the Y adapter (e.g., "M20").',
        enum: Object.values(ThreadSize),
      },
      material: {
        type: Type.STRING,
        description: 'The material for the Y adapter (e.g., "Nickel Plated Brass").',
        enum: Object.values(Material),
      },
    },
    required: ['threadSize', 'material'],
  },
};

/**
 * Sends a message to the Gemini Chat API and processes the response,
 * potentially generating an Exgrip product code via function calling.
 * @param chat The Gemini Chat instance for contextual conversation.
 * @param prompt The user's input prompt.
 * @returns A promise resolving to the generated item code, a clarification question, or an error message.
 */
export async function generateExgripResponse(chat: Chat, prompt: string): Promise<{ text: string; isCode: boolean }> {
  try {
    const response: GenerateContentResponse = await chat.sendMessage({ message: prompt });

    const functionCalls = response.functionCalls;

    if (functionCalls && functionCalls.length > 0) {
      const functionCall = functionCalls[0]; // Assuming only one function call

      if (functionCall.name === 'generateExgripCode') {
        const args = functionCall.args as { threadSize?: ThreadSize; material?: Material };

        if (!args.threadSize || !args.material) {
          // This should ideally be caught by the model's intelligence with system instruction,
          // but as a fallback, explicitly ask if args are missing.
          return {
            text: `I need more information. Please specify both the thread size (e.g., M20) and the material (e.g., Nickel Plated Brass).`,
            isCode: false,
          };
        }

        const itemCode = buildExgripCode(args.threadSize, args.material);
        return { text: itemCode, isCode: true };
      }
    }

    // If no function call, or if the model provides a text response instead
    const textResponse = response.text;
    if (textResponse) {
        return { text: textResponse.trim(), isCode: false };
    }
    
    return { text: 'I could not generate an Exgrip item code. Please try rephrasing your request.', isCode: false };

  } catch (error: any) {
    console.error('Gemini API Error:', error);
    let errorMessage = 'An error occurred while communicating with the Exgrip Product Assistant. Please try again.';
    if (error.message && error.message.includes('API key')) {
      errorMessage = 'Missing or invalid API key. Please ensure process.env.API_KEY is correctly set.';
    } else if (error.message && error.message.includes('content generation failed')) {
      errorMessage = 'I encountered an issue processing your request. Please try a different query.';
    }
    return { text: errorMessage, isCode: false };
  }
}
