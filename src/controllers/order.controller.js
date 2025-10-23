import Order from '../models/order.model.js';
import { BaseController } from './base.controller.js';
import { AppError } from '../error/AppError.js';
import { successRes } from '../utils/success-res.js';

class OrderController extends BaseController {
   constructor() {
       super(Order, ['product_id', 'client_id']);
   }

   async createOrder(req, res, next) {
       try {
           const { product_id, quantity, client_id, total_price } = req.body;
           
           // Validate quantity
           if (quantity <= 0) {
               throw new AppError('Quantity must be greater than 0', 400);
           }

           // Validate total_price
           if (total_price <= 0) {
               throw new AppError('Total price must be greater than 0', 400);
           }

           const order = await Order.create({
               product_id,
               quantity,
               client_id,
               total_price
           });

           const populatedOrder = await Order.findById(order._id)
               .populate('product_id')
               .populate('client_id');
           
           return successRes(res, populatedOrder, 201);
       } catch (error) {
           next(error);
       }
   }

   async getOrdersByClient(req, res, next) {
       try {
           const { clientId } = req.params;
           const { page = 1, limit = 10 } = req.query;
           const skip = (page - 1) * limit;

           const orders = await Order.find({ client_id: clientId })
               .populate('product_id')
               .populate('client_id')
               .skip(skip)
               .limit(parseInt(limit))
               .sort({ createdAt: -1 });

           const total = await Order.countDocuments({ client_id: clientId });

           return successRes(res, {
               data: orders,
               pagination: {
                   current: parseInt(page),
                   total: Math.ceil(total / limit),
                   count: orders.length,
                   totalCount: total
               }
           });
       } catch (error) {
           next(error);
       }
   }

   async getOrdersByProduct(req, res, next) {
       try {
           const { productId } = req.params;
           const { page = 1, limit = 10 } = req.query;
           const skip = (page - 1) * limit;

           const orders = await Order.find({ product_id: productId })
               .populate('product_id')
               .populate('client_id')
               .skip(skip)
               .limit(parseInt(limit))
               .sort({ createdAt: -1 });

           const total = await Order.countDocuments({ product_id: productId });

           return successRes(res, {
               data: orders,
               pagination: {
                   current: parseInt(page),
                   total: Math.ceil(total / limit),
                   count: orders.length,
                   totalCount: total
               }
           });
       } catch (error) {
           next(error);
       }
   }

   async updateOrderQuantity(req, res, next) {
       try {
           const { id } = req.params;
           const { quantity, total_price } = req.body;

           if (quantity <= 0) {
               throw new AppError('Quantity must be greater than 0', 400);
           }

           if (total_price <= 0) {
               throw new AppError('Total price must be greater than 0', 400);
           }

           const order = await Order.findByIdAndUpdate(
               id,
               { quantity, total_price },
               { new: true }
           )
           .populate('product_id')
           .populate('client_id');

           if (!order) {
               throw new AppError('Order not found', 404);
           }

           return successRes(res, order);
       } catch (error) {
           next(error);
       }
   }

   async getOrderStatistics(req, res, next) {
       try {
           const totalOrders = await Order.countDocuments();
           const totalRevenue = await Order.aggregate([
               {
                   $group: {
                       _id: null,
                       total: { $sum: "$total_price" }
                   }
               }
           ]);

           const topProducts = await Order.aggregate([
               {
                   $group: {
                       _id: "$product_id",
                       totalQuantity: { $sum: "$quantity" },
                       totalRevenue: { $sum: "$total_price" },
                       orderCount: { $sum: 1 }
                   }
               },
               {
                   $lookup: {
                       from: "products",
                       localField: "_id",
                       foreignField: "_id",
                       as: "product"
                   }
               },
               { $unwind: "$product" },
               { $sort: { totalQuantity: -1 } },
               { $limit: 5 }
           ]);

           return successRes(res, {
               totalOrders,
               totalRevenue: totalRevenue[0]?.total || 0,
               topProducts
           });
       } catch (error) {
           next(error);
       }
   }
}

export default new OrderController();