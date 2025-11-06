import { GoogleGenerativeAI } from '@google/generative-ai';

class GoogleGeminiService {
  constructor(apiKey) {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Use the model we found from your list
    this.model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  }

  // This is the simple, non-streaming function that takes the full history
  async chat(messages) {
    try {
      // Format the *entire* message history
      const formattedMessages = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      // Call the API with the 'contents' (the full history)
      const result = await this.model.generateContent({
        contents: formattedMessages,
      });

      // Get the response
      const response = result.response;
      return response.text();

    } catch (error) {
      console.error('Google AI error:', error.message);
      throw new Error(`Google AI Error: ${error.message}`);
    }
  }
}

// --- Factory ---
const googleGeminiServiceInstance = new GoogleGeminiService(process.env.GOOGLE_API_KEY);
const AIProviderFactory = {
  getProvider: (providerName) => {
    switch (providerName) {
      case 'google': return googleGeminiServiceInstance;
      default: return googleGeminiServiceInstance;
    }
  },
};
export default AIProviderFactory;