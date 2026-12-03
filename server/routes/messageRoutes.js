import express from "express";
import {
 createMessage,
 getAllMessages,
 getMessageById,
 updateMessage,
 deleteMessage
} from "../controllers/messageController.js";

const router = express.Router();

router.post("/create",createMessage);
router.get("/get-allmessages",getAllMessages);
router.get("/get-message/:id",getMessageById);
router.patch("/update/:id",updateMessage);
router.delete("/delete/:id",deleteMessage);

export default router;