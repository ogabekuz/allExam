import Wallet from '../models/wallet.model.js';
import { BaseController } from './base.controller.js';
import { AppError } from '../error/AppError.js';
import { successRes } from '../utils/success-res.js';

class WalletController extends BaseController {
    constructor() {
        super(Wallet, ['client_id', 'seller_id']);
    }

    async createWallet(req, res, next) {
        try {
            const { card_number, cash, client_id, seller_id } = req.body;
            
            // Check if wallet already exists for this user
            let query = {};
            if (client_id) query.client_id = client_id;
            if (seller_id) query.seller_id = seller_id;
            
            const existsWallet = await Wallet.findOne(query);
            if (existsWallet) {
                throw new AppError('Wallet already exists for this user', 409);
            }

            if (cash < 0) {
                throw new AppError('Cash amount cannot be negative', 400);
            }

            const wallet = await Wallet.create({
                card_number,
                cash,
                client_id,
                seller_id
            });

            const populatedWallet = await Wallet.findById(wallet._id)
                .populate('client_id')
                .populate('seller_id');
            
            return successRes(res, populatedWallet, 201);
        } catch (error) {
            next(error);
        }
    }

    async getWalletByClient(req, res, next) {
        try {
            const { clientId } = req.params;
            const wallet = await Wallet.findOne({ client_id: clientId })
                .populate('client_id')
                .populate('seller_id');
            
            if (!wallet) {
                throw new AppError('Wallet not found for this client', 404);
            }
            
            return successRes(res, wallet);
        } catch (error) {
            next(error);
        }
    }

    async getWalletBySeller(req, res, next) {
        try {
            const { sellerId } = req.params;
            const wallet = await Wallet.findOne({ seller_id: sellerId })
                .populate('client_id')
                .populate('seller_id');
            
            if (!wallet) {
                throw new AppError('Wallet not found for this seller', 404);
            }
            
            return successRes(res, wallet);
        } catch (error) {
            next(error);
        }
    }

    async addCash(req, res, next) {
        try {
            const { id } = req.params;
            const { amount } = req.body;

            if (amount <= 0) {
                throw new AppError('Amount must be greater than 0', 400);
            }

            const wallet = await Wallet.findById(id);
            if (!wallet) {
                throw new AppError('Wallet not found', 404);
            }

            const updatedWallet = await Wallet.findByIdAndUpdate(
                id,
                { $inc: { cash: amount } },
                { new: true }
            )
            .populate('client_id')
            .populate('seller_id');
            
            return successRes(res, updatedWallet);
        } catch (error) {
            next(error);
        }
    }

    async withdrawCash(req, res, next) {
        try {
            const { id } = req.params;
            const { amount } = req.body;

            if (amount <= 0) {
                throw new AppError('Amount must be greater than 0', 400);
            }

            const wallet = await Wallet.findById(id);
            if (!wallet) {
                throw new AppError('Wallet not found', 404);
            }

            if (wallet.cash < amount) {
                throw new AppError('Insufficient balance', 400);
            }

            const updatedWallet = await Wallet.findByIdAndUpdate(
                id,
                { $inc: { cash: -amount } },
                { new: true }
            )
            .populate('client_id')
            .populate('seller_id');
            
            return successRes(res, updatedWallet);
        } catch (error) {
            next(error);
        }
    }

    async transferCash(req, res, next) {
        try {
            const { fromWalletId, toWalletId, amount } = req.body;

            if (amount <= 0) {
                throw new AppError('Amount must be greater than 0', 400);
            }

            const fromWallet = await Wallet.findById(fromWalletId);
            const toWallet = await Wallet.findById(toWalletId);

            if (!fromWallet) {
                throw new AppError('Sender wallet not found', 404);
            }
            if (!toWallet) {
                throw new AppError('Receiver wallet not found', 404);
            }

            if (fromWallet.cash < amount) {
                throw new AppError('Insufficient balance', 400);
            }

            // Transfer money
            await Wallet.findByIdAndUpdate(fromWalletId, { $inc: { cash: -amount } });
            await Wallet.findByIdAndUpdate(toWalletId, { $inc: { cash: amount } });

            const updatedFromWallet = await Wallet.findById(fromWalletId)
                .populate('client_id')
                .populate('seller_id');
            const updatedToWallet = await Wallet.findById(toWalletId)
                .populate('client_id')
                .populate('seller_id');

            return successRes(res, {
                fromWallet: updatedFromWallet,
                toWallet: updatedToWallet,
                transferAmount: amount
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new WalletController();