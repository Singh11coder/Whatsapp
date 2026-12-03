
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true
    },

    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },

    type: {
      type: String,
      enum: ["text"],
      default: "text"
    }
  },
  {
    timestamps: true
  }
);

// Fetch messages of a conversation
messageSchema.index({
  conversationId: 1,
  createdAt: -1,
  _id: -1
});

const Message = mongoose.model("Message", messageSchema);

export default Message;
