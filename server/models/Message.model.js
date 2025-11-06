import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation', // Links this message to a Conversation
    required: true,
  },
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'], // Only allows these values
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  // We can add token counts, etc., here later
}, {
  timestamps: true, // Adds createdAt (shows when message was sent)
});

const Message = mongoose.model('Message', messageSchema);

export default Message;