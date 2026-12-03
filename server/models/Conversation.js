
import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["personal", "group"],
      required: true
    },

    name: {
      type: String,
      trim: true,
      maxlength: 80,
      required: function () {
        return this.type === "group";
      }
    },

    avatar: {
      type: String,
      default: ""
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null
    },

    lastMessageAt: {
      type: Date,
      default: Date.now
    },

    directKey: {
      type: String,
      default: undefined
    }
  },
  {
    timestamps: true
  }
);

// Sort conversations by recent activity
conversationSchema.index({
  lastMessageAt: -1
});

// Prevent duplicate personal conversations
conversationSchema.index(
  { directKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      directKey: { $type: "string" }
    }
  }
);

const Conversation = mongoose.model(
  "Conversation",
  conversationSchema
);

export default Conversation;
