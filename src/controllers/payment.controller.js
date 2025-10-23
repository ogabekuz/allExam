import Payment from '../models/payment.model.js';
import { BaseController } from './base.controller.js';
import { AppError } from '../error/AppError.js';
import { successRes } from '../utils/success-res.js';

class PaymentController extends BaseController {
   constructor() {
       super(Payment, ['order_id']);
   }

   async createPayment(req, res, next) {
       try {
           const { order_id, status = 'pending' } = req.body;
           
           // Check if payment already exists for this order
           const existsPayment = await Payment.findOne({ order_id });
           if (existsPayment) {
               throw new AppError('Payment already exists for this order', 409);
           }

           const payment = await Payment.create({
               order_id,
               status
           });

           const populatedPayment = await Payment.findById(payment._id)
               .populate('order_id');
           
           return successRes(res, populatedPayment, 201);
       } catch (error) {
           next(error);
       }
   }

   async getPaymentByOrderId(req, res, next) {
       try {
           const { orderId } = req.params;
           const payment = await Payment.findOne({ order_id: orderId }).populate('order_id');
           
           if (!payment) {
               throw new AppError('Payment not found for this order', 404);
           }
           
           return successRes(res, payment);
       } catch (error) {
           next(error);
       }
   }

   async updatePaymentStatus(req, res, next) {
       try {
           const { id } = req.params;
           const { status } = req.body;

           // Validate status
           const validStatuses = ['pending', 'completed', 'failed', 'cancelled'];
           if (!validStatuses.includes(status)) {
               throw new AppError('Invalid payment status', 400);
           }

           const payment = await Payment.findByIdAndUpdate(
               id, 
               { status }, 
               { new: true }
           ).populate('order_id');
           
           if (!payment) {
               throw new AppError('Payment not found', 404);
           }
           
           return successRes(res, payment);
       } catch (error) {
           next(error);
       }
   }

   async getPaymentsByStatus(req, res, next) {
       try {
           const { status } = req.params;
           const { page = 1, limit = 10 } = req.query;
           const skip = (page - 1) * limit;

           // Validate status
           const validStatuses = ['pending', 'completed', 'failed', 'cancelled'];
           if (!validStatuses.includes(status)) {
               throw new AppError('Invalid payment status', 400);
           }

           const payments = await Payment.find({ status })
               .populate('order_id')
               .skip(skip)
               .limit(parseInt(limit))
               .sort({ createdAt: -1 });

           const total = await Payment.countDocuments({ status });

           return successRes(res, {
               data: payments,
               pagination: {
                   current: parseInt(page),
                   total: Math.ceil(total / limit),
                   count: payments.length,
                   totalCount: total
               }
           });
       } catch (error) {
           next(error);
       }
   }

   async getPaymentStatistics(req, res, next) {
       try {
           const totalPayments = await Payment.countDocuments();
           
           const statusStats = await Payment.aggregate([
               {
                   $group: {
                       _id: "$status",
                       count: { $sum: 1 }
                   }
               }
           ]);

           const completedPayments = await Payment.aggregate([
               { $match: { status: 'completed' } },
               {
                   $lookup: {
                       from: "orders",
                       localField: "order_id",
                       foreignField: "_id",
                       as: "order"
                   }
               },
               { $unwind: "$order" },
               {
                   $group: {
                       _id: null,
                       totalRevenue: { $sum: "$order.total_price" },
                       count: { $sum: 1 }
                   }
               }
           ]);

           return successRes(res, {
               totalPayments,
               statusStats,
               completedPayments: completedPayments[0] || { totalRevenue: 0, count: 0 }
           });
       } catch (error) {
           next(error);
       }
   }

   async processPayment(req, res, next) {
       try {
           const { id } = req.params;
           
           const payment = await Payment.findById(id);
           if (!payment) {
               throw new AppError('Payment not found', 404);
           }

           if (payment.status !== 'pending') {
               throw new AppError('Payment is not in pending status', 400);
           }

           // Here you would integrate with payment gateway
           // For now, we'll just mark it as completed
           const updatedPayment = await Payment.findByIdAndUpdate(
               id,
               { status: 'completed' },
               { new: true }
           ).populate('order_id');

           return successRes(res, updatedPayment);
       } catch (error) {
           next(error);
       }
   }
}

export default new PaymentController();