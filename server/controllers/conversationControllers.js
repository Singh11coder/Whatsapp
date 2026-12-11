import express from "express";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ConversationMember from "../models/ConversationMember.js";
import mongoose from "mongoose";

/* 
Method	Endpoint	Purpose
POST	/api/v1/conversations/personal	Create or get an existing personal conversation
POST	/api/v1/conversations/group	Create a group conversation
GET	/api/v1/conversations	Get all conversations of logged-in user
GET	/api/v1/conversations/:conversationId	Get conversation details
PATCH	/api/v1/conversations/:conversationId	Update group name/avatar
POST	/api/v1/conversations/:conversationId/members	Add group members
DELETE	/api/v1/conversations/:conversationId/members/:userId	Remove a member
DELETE	/api/v1/conversations/:conversationId/leave	Leave a group
*/

export const createConversation = async(req,res) => {
    const userId = req.user._id;
    const { receiverId } = req.body;

    if(!receiverId) throw new ApiError(400,"Receiver Id not found");

    if(!mongoose.Types.ObjectId.isValid(receiverId)){
       throw new ApiError(400,"Invalid Receiver Id");
    }

    if(userId.toString() === receiverId.toString()){
      throw new ApiError(400,"you can not create chat yourself");
    }

    const receiver = await User.findOne({
       _id:receiverId,
       isActive:true,
    }).select("_id name avatar");
    
    if(!receiver){
       throw new ApiError(400,"Receiver is Inactive or not found");
    }

    const sortedId = [userId.toString(), receiverId.toString()].sort();

    const directKey = sortedId.join('_');

    const existingConversation = await Conversation.findOne({
      directKey,
      type:"personal" 
    });

    if(existingConversation){
       const members = await ConversationMember.find({
          conversationId:existingConversation._id
       }).populate("userId","name avatar");

       return res.status(200).json({
           success:true,
           message:"Personal conversation already exist",
           conversation: existingConversation,
           members
       })
    }

    // if New conversation is there 
    // here we will create conversation and members using transaction

    const session = await mongoose.startSession();
    let conversation;

    try{
      await session.withTransaction(async()=>{
        // create session
         const [newConversation]  = await Conversation.create(
          [
            {
              type:"personal",
              createdBy:userId,
              directKey
            }
          ],
          {session});

          const members = [
          {
           conversationId:newConversation._id,
           userId: currentUserId,
           role:"member"
          },
          {
           conversationId:newConversation.-id,
           userId:receiver._id,
           role:"member"
          }
         ]

          await ConversationMember.create(member,{session});
          conversation = newConversation;
       })
    }
    catch(error){
       if(error.code ===11000){
          const existing = await Conversation.findOne({
              directKey,
              type:"personal"
          });

          if(existing){
              
            const members = await Members.find({
                consversationId:existing._id,
            }).populate("userId","name avatar");
          }

           return res.status(200).json({
            success: true,
            message: "Personal conversation already exists",
            conversation: existing,
            members
           });

         }

         throw error;
    }
    finally{
       await session.endSession();
    }

   const members = await ConversationMember.find({
    conversationId: conversation._id
   }).populate("userId", "name avatar");

   return res.status(201).json({
    success: true,
    message: "Personal conversation created successfully",
    conversation,
    members
  });

}

export const createGroupConversation = async(req,res) => {
    
    const currentUser = req.user?._id;
    const {name,avatar="",members=[]} = req.body;
    
    if(typeof name !== "string" || name.trim().length<2 || name.trim().length>50){
        throw new ApiError(400,"Group name must be between 2 and 80 characters");
    }

    if(!Array.isArray(members)){
        throw new ApiError(400,"members must be an array");
    }

    if(typeof avatar !== "string"){
       throw new ApiError(400,"avatar must be a string");
    }

    for(let memberId of members){
       if(!mongoose.Types.ObjectId.isValid(memberId)){
          throw new ApiError(400,`Invalid Member Id :${memberId}`);
       }
    }

    const uniqueMemberIds = [
      ...new Set(members.map(id => id.toString()))
    ].filter((val) => {
       return val != currentUser.toString();
    });

    if(uniqueMemberIds.length<1){
       throw new ApiError(400,"A group must have at least two members");
    }

    if(uniqueMemberIds.length + 1 > 100){
       throw new ApiError(400,"A group cannot have more than 100 members");
    }

    const validUsers = await User.find({
      _id:{$in:{uniqueMemberIds}},
      isActive: true
    });

    if(validUsers.length !== uniqueMemberIds.length){
       throw new ApiError(400,"Please select only Active members");
    }

    const session = await mongoose.startSession();
    let conversation = "";

    try{
      await session.withTransaction(async() => {
        
          const [newConversation] = await conversation.create([{
             type:"group",
             name:name.trim(),
             avatar:avatar.trim(),
             createdBy:currentUser
          }],{session});

          const conversationMembers = [
             {
                conversationId:newConversation._id,
                userId:currentUser,
                role:"admin"
             },
             ...uniqueMemberIds.map((userId) => {
                 conversationId:newConversation._id,
                 userId,
                 role:"member"
             })
          ];

          await ConversationMember.insertMany(
             conversationMembers,
             { session }
          )

          conversation = newConversation;

      })
    }catch(error){
        throw new ApiError(500,error.message);
    }finally{
       await session.endSession();
    }

}

export const getAllConversation = async(req,res) => {
     const userId = req.user._id;
     
     if(!mongoose.Types.ObjectId.isValid(userId)){
        throw new ApiError(400,"User Id is not valid");
     }

     const memberShips = await ConversationMember.find({
        _id:userId
     }).select("conversationId");

     const conversationIds = memberShips.map((member) => {
           return member.conversationId;
     })

     if(conversationIds.length === 0){
        return res.status(200).json({
            success:true,
            conversation:[]
        })
     }

     const totalConversation = await Conversation.countDocuments({
        _id:{$in: conversationIds}
     });
      
     const conversations = await Conversation.find({
        _id:{$in:conversationIds}
     })
     .sort({
        lastMessageAt:-1,
        _id:-1
     })
     .skip(skip)
     .limit(limit)
     .populate({
         path:"lastMessage",
         select:"content senderId type createdAt",
         populate:{
            path:"senderId",
            select:"name avatar"
         }
     })
     .populate("createdBy","name avatar")
     .lean();

     //fetch members of conversation
     

     
}

export const getConversationById = async(req,res) => {

}

export const updateConversation = async(req,res) => {

} 

export const deleteConversation = async(req,res) => {

}
