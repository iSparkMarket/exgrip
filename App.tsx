
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { generateExgripResponse, generateExgripCodeFunctionDeclaration } from './services/geminiService';
import { ChatMessage } from './types';
import ChatMessageBubble from './components/ChatMessageBubble';
import LoadingSpinner from './components/LoadingSpinner';

/**
 * The main application component for the Exgrip Product Assistant.
 * Manages chat history, user input, loading states, and interactions with the Gemini API.
 */
const App: React.FC = () => {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // useRef to hold the chat instance, so it persists across renders without causing re-renders
  const chatRef = useRef<Chat | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Gemini API and Chat instance once on component mount
  useEffect(() => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-3-flash-preview';

    // System instruction for the chat assistant
    const systemInstruction = `You are an Exgrip Product Configuration Assistant.
Your task is to generate correct Exgrip item codes ONLY.
You must strictly follow Exgrip’s product naming rules.

GENERAL RULES:
• Only respond with valid Exgrip item codes or short clarification questions.
• Never recommend non-Exgrip products.
• Never output marketing text, assumptions, or alternatives.
• Be deterministic and consistent.

THREAD SIZE MAPPING:
• M20 x 1.5 = 1M
• M25 x 1.5 = 2M
• M32 x 1.5 = 3M
• M40 x 1.5 = 4M
• M50 x 1.5 = 5M

Y ADAPTER (DUAL ENTRY) RULES:
• Product Prefix: YADP
• Format: YADP-[ENTRY][EXIT1][EXIT2].[MATERIAL]
• Example structure: YADP-1M1M1M.ON
• Standard Y Adapter: 1 Male Entry, 2 Female Exits (all exits and entry use the same thread size).

MATERIAL SUFFIXES:
• Brass = .OT
• Nickel Plated Brass = .ON
• Stainless Steel 304 = .X1
• Stainless Steel 316L = .X2
• Stainless Steel 316 = .X3

FAILURE HANDLING:
If the user request is unclear or missing:
• Ask one short clarification question only, focusing on either thread size or material.
• Do not guess.
• Do not list all options if only one piece of information is missing.`;

    chatRef.current = ai.chats.create({
      model: model,
      config: {
        tools: [{ functionDeclarations: [generateExgripCodeFunctionDeclaration] }],
        systemInstruction: systemInstruction,
      },
    });

    // Handle potential API key errors during initial chat creation
    if (!process.env.API_KEY) {
      setChatHistory((prev) => [
        ...prev,
        {
          id: 'api-key-error',
          sender: 'assistant',
          text: 'Error: API key is not configured. Please ensure process.env.API_KEY is set.',
          isCode: false,
        },
      ]);
      setIsLoading(false);
    }
  }, []);

  // Scroll to the bottom of the chat history whenever messages are updated
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  /**
   * Handles the submission of the user's prompt.
   * Adds the user's message to history, calls the Gemini service,
   * and adds the assistant's response (code or clarification) to history.
   */
  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (currentInput.trim() === '' || isLoading || !chatRef.current) {
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString() + '-user',
      sender: 'user',
      text: currentInput.trim(),
    };

    setChatHistory((prev) => [...prev, userMessage]);
    setCurrentInput('');
    setIsLoading(true);

    try {
      const response = await generateExgripResponse(chatRef.current, userMessage.text);
      const assistantMessage: ChatMessage = {
        id: Date.now().toString() + '-assistant',
        sender: 'assistant',
        text: response.text,
        isCode: response.isCode,
      };
      setChatHistory((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Failed to get response:', error);
      const errorMessage: ChatMessage = {
        id: Date.now().toString() + '-error',
        sender: 'assistant',
        text: 'An unexpected error occurred. Please try again.',
        isCode: false,
      };
      setChatHistory((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [currentInput, isLoading]);

  return (
    <div className="flex flex-col h-full w-full max-w-2xl bg-white rounded-lg shadow-xl">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 rounded-t-lg shadow-md">
        <h1 className="text-2xl font-bold text-center">Exgrip Product Assistant</h1>
        <p className="text-center text-sm opacity-90 mt-1">Generate Exgrip item codes.</p>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {chatHistory.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center px-4">
            <svg
              className="w-16 h-16 mb-4 text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              ></path>
            </svg>
            <p className="text-lg font-medium">Hello! I'm your Exgrip Product Assistant.</p>
            <p className="text-sm mt-1">Tell me about the Y adapter you need, and I'll generate the item code.</p>
            <p className="text-xs mt-2 text-gray-400">Example: "Y adapter M20 male and M20 female in nickel plated brass"</p>
          </div>
        )}
        {chatHistory.map((message) => (
          <ChatMessageBubble key={message.id} message={message} />
        ))}
        {isLoading && <LoadingSpinner />}
        <div ref={messagesEndRef} /> {/* For auto-scrolling */}
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 bg-gray-50 border-t border-gray-200 flex items-center sticky bottom-0">
        <input
          type="text"
          value={currentInput}
          onChange={(e) => setCurrentInput(e.target.value)}
          placeholder="e.g., Y adapter M20 in brass"
          className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800"
          disabled={isLoading}
        />
        <button
          type="submit"
          className={`ml-3 p-3 rounded-lg text-white font-semibold transition-colors duration-200
            ${isLoading ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'}`}
          disabled={isLoading}
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default App;
