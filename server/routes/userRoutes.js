
import express from "express";

import {
  getMyProfile,
  searchUser,
  getAnotherUserProfile,
  updateUser,
  deleteUser
} from "../controllers/user.controller.js";

const router = express.Router();


router.get("/me", getMyProfile);
router.get("/search", searchUser);
router.get("/:userId", getAnotherUserProfile);
router.patch("/me", updateUser);
router.delete("/me", deleteUser);

export default router;
