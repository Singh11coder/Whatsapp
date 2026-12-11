import express from "express";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import mongoose from "mongoose";
import { useResolvedPath } from "react-router";



export const getMyProfile = asyncHandler(async(req,res) => {
    const id = req.user?._id;
    const user = await User.findById(id);
    if(!user) throw new ApiError(400,"User not found");

    return res.status(200).json({
        success:true,
        message:"Profile fetched successfully",
        user
    })
})

export const getAnotherUserProfile = asyncHandler(async(req,res) => {
      const {userId} = req.params;

      if(!mongoose.Types.ObjectId.isValid(userId)){
         throw new ApiError(400,"Invalid User Id");
      }

      const user = await User.findOne({
          id:userId,
          isActive:true,
      }).select("name, avatar email createdAt");

      if(!user){
        throw new ApiError(400,"User Not found");
      }

      return res.status(200).json({
          success:true,
          message:"Another User Profile",
          user
      })
})

export const searchUser = asyncHandler(async(req,res) => {
      const {q} = req.query;
      q= q.toLowerCase();
      q = q.trim();
      if(!q){
         throw new ApiError(400,"Search Query required");
      }

      const user = await User.find({
         id:{$ne:req.user._id},
         isActive:true,
         name:{
           $regex:q.trim(),
           $options:"i"
         }
      }).select("name avatar").limit(20);

      

      res.status(200).json({
         success:true,
         count:user.length,
         user
      })
})

export const updateUser = asyncHandler(async(req,res) => {
     const {name, avatar} = req.body;
     const updates = {};
     if(name!==undefined){
        if(typeof name !== "string" || name.trim().length < 2 || name.trim().length>50){
            throw new ApiError(400,"Name must be between 2 and 50 characters");
        }
     }

     if(avatar !==undefined){
        if(typeof avatar !== "string"){
            throw new ApiError(400,"Avatar must be a valid String");
        }
     }
     updates.name = name.trim();
     updates.avatar = avatar.trim();

     if(Object.keys(updates).length === 0){
        throw new ApiError(400,"No valid fields provided for updated");
     }

     const user = await User.findOneAndUpdate(
        {
           _id:req.user._id,
           isActive: true
        },
        {$set:updates},
        {
            new:true,
            runValidators:true
        }
     ).select("name email avatar createdAt");

     if(!user){
        throw new ApiError(404,"user not found");
     }

     return res.status(200).json({
         success:true,
         message:"Profie updated successfully",
         user  
     });
})

export const deleteUser = asyncHandler(async(req,res) => {
     const user = await User.findOneAndUpdate(
        {
            _id:req.user._id,
            isActive:true,
        },
        {$set:{isActive:true}},
        {
            new:true
        }
     ).select("_id name");

     if(!user){
        throw new ApiError(404,"User not found or already deleted");
     }

     return res.status(200).json({
         success:true,
         message:"Account deactivated successfully"
     })
});