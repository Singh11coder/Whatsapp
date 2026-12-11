import Session from "../models/Session.js";
import crypto from "crypto";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/generateTokens.js";

import { hashToken } from "../utils/hashToken.js";

const refreshExpiryMs = 7 * 24 * 60 * 60 * 1000;

export const createSession = async(userId) => {
     
   const sessionId = crypto.randomUUID();

    const refreshToken = generateRefreshToken(
    userId,
    sessionId
   );

   await Session.create({
    _id: sessionId,
    userId,
    refreshTokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + refreshExpiryMs),
   });

   const accessToken = generateAccessToken(userId);

   return {
    accessToken,
    refreshToken,
  };
}


export const rotateSession = async(oldToken, decoded) => {
    const session = await Session.findOne({
        _id: decoded.sid,
        userId: decoded.sub,
        revokedAt: null,
        expiresAt: {$gt: new Date()}
    })

    if(!session){
       return null;
    }

    if (session.refreshTokenHash !== hashToken(oldToken)) {
    // A token was reused or does not match this session.
    await Session.updateOne(
      { _id: session._id, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );

     return null;
    }

    const newRefreshToken = generateRefreshToken(
    decoded.sub,
    decoded.sid
    );

    const updatedSession = await Session.findOneAndUpdate(
    {
      _id: session._id,
      refreshTokenHash: hashToken(oldToken),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        refreshTokenHash: hashToken(newRefreshToken),
      },
    },
    { new: true }
    );

    if(!updatedSession){
       return null;
    }

    return {
     accessToken: generateAccessToken(decoded.sub),
     refreshToken: newRefreshToken,
    };
}