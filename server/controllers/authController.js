import User from "../models/User.js";
import Session from "../models/Session.js";
import jwt from "jsonwebtoken";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

import { createSession, rotateSession } from "../services/authService.js";
import { cookieOptions, clearCookieOptions } from "../utils/cookieOptions.js";

export const registerUser = asyncHandler(async(req,res) => {
    const {name, email, password, avatar, isActive} = req.body;

    if(!name || !email || !password) throw new ApiError(400,"All fields are required");
    
    const existingUser = await User.findOne({email});

    if(existingUser) throw new ApiError(400,"User already exist");

    const user = await User.create({
        name,
        email,
        password,
        avatar: avatar? avatar : "",
        isActive: isActive? isActive : ""
    });
   
    const tokens = await createSession(user._id);

    res.status(201).json({
        success:true,
        accessToken:token.accessToken,
        user:{
           _id:user._id,
           name:user.name,
           email:user.email
        }
    })
})

export const loginUser = asyncHandler(async(req,res) => {
    const {email, password} = req.body;

    const user = await User.findOne({email}).select("+password");

    if(!user){
        throw new ApiError(400,"User not found");
    }
   
    if(!user.isActive){
        throw new ApiError(403,"Account is disabled");
    }

    const tokens = await createSession(user._id);

    res.cookie("refreshtoken",tokens.refreshToken,cookieOptions);

    res.status(200).json({
         success:true,
         accessToken:tokens.accessToken,
         user:{
            _id:users._id,
            name:user.name,
            email:user.email
         }
    })
});

export const refreshAccessToken = asyncHandler(async(req,res) => {
     const oldToken = req.cookies?.refreshToken;

     if(!oldToken){
        throw new ApiError(400,"Refresh Token Missing");
     }

     let decoded;

     try{
        decoded = jwt.verify(
         oldToken,
         process.env.REFRESH_TOKEN_SECRET,
         {algorithm:['HS256']}
        )

        if(decoded.type !=="refresh"){
            throw new ApiError(400,"Invalid Token Type");
        }
     }
     catch{
        res.clearCookie("refreshToken",clearCookieOptions);
        throw new ApiError(401,"Invalid or Expire Token");
     }

     const tokens = await rotateSession(oldToken, decoded);

     if(!tokens){
        res.clearCookie("refreshToken",clearCookieOptions);
        throw new ApiError(401,"Session expired or refresh token reused");
     }

     res.cookie("refreshToken",tokens.refreshToken,cookieOptions);

     res.status(200).json({
         success:true,
         accessToken: token.accessToken,
     })
})

export const logoutUser = asyncHandler(async(req, res) => {
    const refreshToken = req.cookie?.refreshToken;
    if(refreshToken){
       let decoded;
       try{
         decoded = jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET,
            {algorithms:['HS256']}
         )
       }
       catch{
          decoded = null;
       }
    }

    if(decoded && decoded.type ==="refresh" && decoded.sub===req.user._id.toString() && decoded.sid){
        await Session.updateOne(
            {
              _id: decoded.sid,
              userId: req.user._id,
              refreshTokenHash: hashToken(refreshToken),
              revokedAt: null,
              expiresAt: { $gt: new Date() },
            },
            {
                $set:{
                    revokedAt:new Date()
                },
            }
        )
    }

    res.clearCookie(
        "refreshToken",
        clearCookieOptions
    )
    
    return res.status(200).json({
     success: true,
     message: "Logged out successfully",
    });
})