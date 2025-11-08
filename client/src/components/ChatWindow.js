import React, { useState } from 'react';
import axios from 'axios';
import MessageList from './MessageList';
import ChatInput from './ChatInput';

function ChatWindow() {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);

  const handleNewChat = () => {
    setMessages([]);       // Clear the messages from the UI
    setConversationId(null); // Reset the conversation ID
  };

  const handleSendMessage = async (userMessage) => {
    // 1. Add user message to UI immediately
    const newUserMessage = { role: 'user', content: userMessage };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);

    // 2. Get the token from local storage
    const token = localStorage.getItem('token');
    
    // 3. Send message to the backend (simple axios post)
    try {
      const response = await axios.post(
        '/api/chat', // Use the simple, non-streaming endpoint
        {
          message: userMessage,
          conversationId: conversationId, // Will be null for the first message
        },
        {
          headers: {
            Authorization: `Bearer ${token}`, // Send our token!
          },
        }
      );

      // 4. Add the assistant's response to the UI
      const { assistantMessage, conversationId: newConversationId } = response.data;
      setMessages((prevMessages) => [...prevMessages, assistantMessage]);

      // 5. Save the conversationId for the next message
      if (!conversationId) {
        setConversationId(newConversationId);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages((prevMessages) => [
        ...prevMessages,
        { role: 'assistant', content: 'Sorry, I ran into an error.' },
      ]);
    }
  };

  return (
    <div className="chat-window">
      {/* --- This is the header with the New Chat button --- */}
      <div className="chat-header">
        <h3>My Chatbot</h3>
        <button onClick={handleNewChat} className="new-chat-btn">
          + New Chat
        </button>
      </div>

      <MessageList messages={messages} />
      <ChatInput onSend={handleSendMessage} />
    </div>
  );
}

export default ChatWindow;