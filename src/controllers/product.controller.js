import Product from '../models/product.model.js';
import { BaseController } from './base.controller.js';
import { AppError } from '../error/AppError.js';
import { successRes } from '../utils/success-res.js';

class ProductController extends BaseController {
    constructor() {
        super(Product, ['category_id', 'seller_id']);
    }

    async createProduct(req, res, next) {
        try {
            const { name, price, quantity } = req.body;
            
            // Validate price and quantity
            if (price <= 0) {
                throw new AppError('Price must be greater than 0', 400);
            }
            if (quantity < 0) {
                throw new AppError('Quantity cannot be negative', 400);
            }

            const product = await Product.create({
                ...req.body,
                images: req?.file?.filename ?? ''
            });

            const populatedProduct = await Product.findById(product._id)
                .populate('category_id')
                .populate('seller_id');
            
            return successRes(res, populatedProduct, 201);
        } catch (error) {
            next(error);
        }
    }

    async getProductsByCategory(req, res, next) {
        try {
            const { categoryId } = req.params;
            const { page = 1, limit = 10 } = req.query;
            const skip = (page - 1) * limit;

            const products = await Product.find({ category_id: categoryId })
                .populate('category_id')
                .populate('seller_id')
                .skip(skip)
                .limit(parseInt(limit))
                .sort({ createdAt: -1 });

            const total = await Product.countDocuments({ category_id: categoryId });

            return successRes(res, {
                data: products,
                pagination: {
                    current: parseInt(page),
                    total: Math.ceil(total / limit),
                    count: products.length,
                    totalCount: total
                }
            });
        } catch (error) {
            next(error);
        }
    }

    async getProductsBySeller(req, res, next) {
        try {
            const { sellerId } = req.params;
            const { page = 1, limit = 10 } = req.query;
            const skip = (page - 1) * limit;

            const products = await Product.find({ seller_id: sellerId })
                .populate('category_id')
                .populate('seller_id')
                .skip(skip)
                .limit(parseInt(limit))
                .sort({ createdAt: -1 });

            const total = await Product.countDocuments({ seller_id: sellerId });

            return successRes(res, {
                data: products,
                pagination: {
                    current: parseInt(page),
                    total: Math.ceil(total / limit),
                    count: products.length,
                    totalCount: total
                }
            });
        } catch (error) {
            next(error);
        }
    }

    async searchProducts(req, res, next) {
        try {
            const { search, minPrice, maxPrice, category } = req.query;
            const { page = 1, limit = 10 } = req.query;
            const skip = (page - 1) * limit;

            let query = {};

            if (search) {
                query.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } }
                ];
            }

            if (minPrice || maxPrice) {
                query.price = {};
                if (minPrice) query.price.$gte = Number(minPrice);
                if (maxPrice) query.price.$lte = Number(maxPrice);
            }

            if (category) {
                query.category_id = category;
            }

            const products = await Product.find(query)
                .populate('category_id')
                .populate('seller_id')
                .skip(skip)
                .limit(parseInt(limit))
                .sort({ createdAt: -1 });

            const total = await Product.countDocuments(query);

            return successRes(res, {
                data: products,
                pagination: {
                    current: parseInt(page),
                    total: Math.ceil(total / limit),
                    count: products.length,
                    totalCount: total
                }
            });
        } catch (error) {
            next(error);
        }
    }

    async updateProductQuantity(req, res, next) {
        try {
            const { id } = req.params;
            const { quantity } = req.body;

            if (quantity < 0) {
                throw new AppError('Quantity cannot be negative', 400);
            }

            const product = await Product.findByIdAndUpdate(
                id,
                { quantity },
                { new: true }
            )
            .populate('category_id')
            .populate('seller_id');

            if (!product) {
                throw new AppError('Product not found', 404);
            }

            return successRes(res, product);
        } catch (error) {
            next(error);
        }
    }
}

export default new ProductController();