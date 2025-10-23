import jwt from 'jsonwebtoken';
import config from '../config/index.js';

class Token {
    generateAccessToken(payload) {
        return jwt.sign(payload, config.TOKEN.ACCESS_KEY, {
            expiresIn: config.TOKEN.ACCESS_TIME
        });
    }

    generateRefreshToken(payload) {
        return jwt.sign(payload, config.TOKEN.REFRESH_KEY, {
            expiresIn: config.TOKEN.REFRESH_TIME
        });
    }

    verifyToken(token, secretKey) {
        try {
            return jwt.verify(token, secretKey);
        } catch (error) {
            return null;
        }
    }

    writeToCookie(res, name, token, days) {
        res.cookie(name, token, {
            maxAge: days * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });
    }
}

export default new Token();