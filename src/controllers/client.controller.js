import Client from '../models/client.model.js';
import { BaseController } from './base.controller.js';
import crypto from '../utils/Crypto.js';
import { AppError } from '../error/AppError.js';
import { successRes } from '../utils/success-res.js';
import token from '../utils/Token.js';
import config from '../config/index.js';

class ClientController extends BaseController {
   constructor() {
       super(Client, []);
   }

   async createClient(req, res, next) {
       try {
           const { phone_number, email, password } = req.body;
           const existsPhone = await Client.findOne({ phone_number });
           if (existsPhone) {
               throw new AppError('Phone number already exists', 409);
           }
           const existsEmail = await Client.findOne({ email });
           if (existsEmail) {
               throw new AppError('Email address already exists', 409);
           }
           const hashedPassword = await crypto.encrypt(password);
           delete req.body.password;
           const client = await Client.create({
               ...req.body,
               hashed_password: hashedPassword,
               device: req?.body?.device ?? ''
           });
           return successRes(res, client, 201);
       } catch (error) {
           next(error);
       }
   }

   async signIn(req, res, next) {
       try {
           const { phone_number, password } = req.body;
           const client = await Client.findOne({ phone_number });
           if (!client) {
               throw new AppError('Phone number or password incorrect', 400);
           }
           const isMatchPassword = await crypto.decrypt(password, client?.hashed_password ?? '');
           if (!isMatchPassword) {
               throw new AppError('Phone number or password incorrect', 400);
           }
           if (!client.is_active) {
               throw new AppError('Account is inactive', 403);
           }
           const payload = {
               id: client._id, role: client.role, isActive: client.is_active
           };
           const accessToken = token.generateAccessToken(payload);
           const refreshToken = token.generateRefreshToken(payload);
           token.writeToCookie(res, 'refreshTokenClient', refreshToken, 30);
           return successRes(res, {
               token: accessToken,
               client
           });
       } catch (error) {
           next(error);
       }
   }

   async generateNewToken(req, res, next) {
       try {
           const refreshToken = req.cookies?.refreshTokenClient;
           if (!refreshToken) {
               throw new AppError('Authorization error', 401);
           }
           const verifiedToken = token.verifyToken(refreshToken, config.TOKEN.REFRESH_KEY);
           if (!verifiedToken) {
               throw new AppError('Refresh token expire', 401);
           }
           const client = await Client.findById(verifiedToken?.id);
           if (!client) {
               throw new AppError('Forbidden user', 403);
           }
           const payload = {
               id: client._id, role: client.role, isActive: client.is_active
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
           const refreshToken = req.cookies?.refreshTokenClient;
           if (!refreshToken) {
               throw new AppError('Refresh token not found', 401);
           }
           const verifiedToken = token.verifyToken(refreshToken, config.TOKEN.REFRESH_KEY);
           if (!verifiedToken) {
               throw new AppError('Refresh token expire', 401);
           }
           const client = await Client.findById(verifiedToken?.id);
           if (!client) {
               throw new AppError('Forbidden user', 403);
           }
           res.clearCookie('refreshTokenClient');
           return successRes(res, {});
       } catch (error) {
           next(error);
       }
   }

   async updateProfile(req, res, next) {
       try {
           const { id } = req.params;
           const { phone_number, email } = req.body;
           
           if (phone_number) {
               const existsPhone = await Client.findOne({ 
                   phone_number, 
                   _id: { $ne: id } 
               });
               if (existsPhone) {
                   throw new AppError('Phone number already exists', 409);
               }
           }
           
           if (email) {
               const existsEmail = await Client.findOne({ 
                   email, 
                   _id: { $ne: id } 
               });
               if (existsEmail) {
                   throw new AppError('Email already exists', 409);
               }
           }

           const client = await Client.findByIdAndUpdate(id, req.body, { new: true });
           
           if (!client) {
               throw new AppError('Client not found', 404);
           }
           
           return successRes(res, client);
       } catch (error) {
           next(error);
       }
   }
}

export default new ClientController();