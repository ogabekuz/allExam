import Seller from '../models/seller.model.js';
import { BaseController } from './base.controller.js';
import crypto from '../utils/Crypto.js';
import { AppError } from '../error/AppError.js';
import { successRes } from '../utils/success-res.js';
import token from '../utils/Token.js';
import config from '../config/index.js';

class SellerController extends BaseController {
    constructor() {
        super(Seller, []);
    }

    async createSeller(req, res, next) {
        try {
            const { phone_number, email, password } = req.body;
            const existsPhone = await Seller.findOne({ phone_number });
            if (existsPhone) {
                throw new AppError('Phone number already exists', 409);
            }
            const existsEmail = await Seller.findOne({ email });
            if (existsEmail) {
                throw new AppError('Email address already exists', 409);
            }
            const hashedPassword = await crypto.encrypt(password);
            delete req.body.password;
            const seller = await Seller.create({
                ...req.body,
                hashed_password: hashedPassword,
                device: req?.body?.device ?? ''
            });
            return successRes(res, seller, 201);
        } catch (error) {
            next(error);
        }
    }

    async signIn(req, res, next) {
        try {
            const { phone_number, password } = req.body;
            const seller = await Seller.findOne({ phone_number });
            if (!seller) {
                throw new AppError('Phone number or password incorrect', 400);
            }
            const isMatchPassword = await crypto.decrypt(password, seller?.hashed_password ?? '');
            if (!isMatchPassword) {
                throw new AppError('Phone number or password incorrect', 400);
            }
            if (!seller.is_active) {
                throw new AppError('Account is inactive', 403);
            }
            const payload = {
                id: seller._id, role: seller.role, isActive: seller.is_active
            };
            const accessToken = token.generateAccessToken(payload);
            const refreshToken = token.generateRefreshToken(payload);
            token.writeToCookie(res, 'refreshTokenSeller', refreshToken, 30);
            return successRes(res, {
                token: accessToken,
                seller
            });
        } catch (error) {
            next(error);
        }
    }

    async generateNewToken(req, res, next) {
        try {
            const refreshToken = req.cookies?.refreshTokenSeller;
            if (!refreshToken) {
                throw new AppError('Authorization error', 401);
            }
            const verifiedToken = token.verifyToken(refreshToken, config.TOKEN.REFRESH_KEY);
            if (!verifiedToken) {
                throw new AppError('Refresh token expire', 401);
            }
            const seller = await Seller.findById(verifiedToken?.id);
            if (!seller) {
                throw new AppError('Forbidden user', 403);
            }
            const payload = {
                id: seller._id, role: seller.role, isActive: seller.is_active
            }
            const accessToken = token.generateAccessToken(payload);
            return successRes(res, {
                token: accessToken
            });
        } catch (error) {
            next(error);
        }
    }

    async signOut(req, res, next) {
        try {
            const refreshToken = req.cookies?.refreshTokenSeller;
            if (!refreshToken) {
                throw new AppError('Refresh token not found', 401);
            }
            const verifiedToken = token.verifyToken(refreshToken, config.TOKEN.REFRESH_KEY);
            if (!verifiedToken) {
                throw new AppError('Refresh token expire', 401);
            }
            const seller = await Seller.findById(verifiedToken?.id);
            if (!seller) {
                throw new AppError('Forbidden user', 403);
            }
            res.clearCookie('refreshTokenSeller');
            return successRes(res, {});
        } catch (error) {
            next(error);
        }
    }
}

export default new SellerController();