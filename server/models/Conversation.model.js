import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // This creates a direct link to the User model
    required: true,
  },
  title: {
    type: String,
    default: 'New Conversation', // Default title for new chats
  },
  // We'll add more here later, like system prompts or provider settings
}, {
  timestamps: true, // Adds createdAt and updatedAt
});

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;