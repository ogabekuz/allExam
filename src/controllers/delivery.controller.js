import Delivery from '../models/delivery.model.js';
import { BaseController } from './base.controller.js';
import { AppError } from '../error/AppError.js';
import { successRes } from '../utils/success-res.js';

class DeliveryController extends BaseController {
   constructor() {
       super(Delivery, ['order_id']);
   }

   async createDelivery(req, res, next) {
       try {
           const { order_id, address } = req.body;
           
           // Check if delivery already exists for this order
           const existsDelivery = await Delivery.findOne({ order_id });
           if (existsDelivery) {
               throw new AppError('Delivery already exists for this order', 409);
           }

           const delivery = await Delivery.create({
               order_id,
               address
           });
           
           return successRes(res, delivery, 201);
       } catch (error) {
           next(error);
       }
   }

   async getDeliveryByOrderId(req, res, next) {
       try {
           const { orderId } = req.params;
           const delivery = await Delivery.findOne({ order_id: orderId }).populate('order_id');
           
           if (!delivery) {
               throw new AppError('Delivery not found for this order', 404);
           }
           
           return successRes(res, delivery);
       } catch (error) {
           next(error);
       }
   }

   async updateDeliveryAddress(req, res, next) {
       try {
           const { id } = req.params;
           const { address } = req.body;

           const delivery = await Delivery.findByIdAndUpdate(
               id, 
               { address }, 
               { new: true }
           ).populate('order_id');
           
           if (!delivery) {
               throw new AppError('Delivery not found', 404);
           }
           
           return successRes(res, delivery);
       } catch (error) {
           next(error);
       }
   }

   async getDeliveriesByAddress(req, res, next) {
       try {
           const { search } = req.query;
           let query = {};
           
           if (search) {
               query.address = { $regex: search, $options: 'i' };
           }

           const deliveries = await Delivery.find(query)
               .populate('order_id')
               .sort({ createdAt: -1 });
               
           return successRes(res, deliveries);
       } catch (error) {
           next(error);
       }
   }
}

export default new DeliveryController();