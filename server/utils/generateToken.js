import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const generateAccessToken = (userId) => {
   const payload = {
     sub: userId.toString(),
     type:"access"
   }
   return jwt.sign(payload,process.env.ACCESS_TOKEN_SECRET,{
     algorithm:"HS256",
     expiresIn:process.env.ACCESS_TOKEN_EXPIRY || "15m"
   }
  );
};

export const generateRefreshToken = (userId, sessionId) => {
   const payload = {
      sub:userId.toString(),
      sid:sessionId.toString(),
      type:"refresh"
   }
   return jwt.sign(payload,process.env.REFRESH_TOKEN_SECRET,{
      algorithm:"HS256",
      expiresIn:process.env.REFRESH_TOKEN_SECRET || "7d"
   })
}

