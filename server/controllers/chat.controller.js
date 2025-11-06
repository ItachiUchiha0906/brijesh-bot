import Conversation from '../models/Conversation.model.js';
import Message from '../models/Message.model.js';
import AIProviderFactory from '../services/ai/AIProviderFactory.js';

// We only export the one controller
export const postMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const { message, conversationId } = req.body;

    let currentConversation;
    if (conversationId) {
      currentConversation = await Conversation.findById(conversationId);
      if (currentConversation && currentConversation.userId.toString() !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
    } 
    if (!currentConversation) {
      currentConversation = new Conversation({ userId: userId });
      await currentConversation.save();
    }

    // Save the user's message
    const userMessage = new Message({
      conversationId: currentConversation._id,
      role: 'user',
      content: message,
    });
    await userMessage.save();

    // Get the *full* chat history for memory
    const history = await Message.find({ 
      conversationId: currentConversation._id 
    }).sort({ createdAt: 1 });

    const formattedHistory = history.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    // Call the simple, non-streaming 'chat' function
    const aiProvider = AIProviderFactory.getProvider('google');
    const assistantResponseContent = await aiProvider.chat(formattedHistory);

    // Save the AI's full response
    const assistantMessage = new Message({
      conversationId: currentConversation._id,
      role: 'assistant',
      content: assistantResponseContent,
    });
    await assistantMessage.save();
    
    // Send both messages back
    res.status(201).json({
      conversationId: currentConversation._id,
      userMessage: userMessage,
      assistantMessage: assistantMessage,
    });

  } catch (error) {
    console.error('Chat message error:', error);
    if (error.message.startsWith('Google AI Error')) {
      return res.status(502).json({ message: 'Bad Gateway: AI service failed' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};