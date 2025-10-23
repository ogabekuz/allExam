import Product from "../model/product.model.js";
import { isValidObjectId } from "mongoose";

export class ProductClass {
    async CreateProduct(req, res) {
        try {
            const newProduct = await Product.create(req.body);
            return res.status(201).json({
                statusCode: 201,
                message: 'success',
                data: newProduct
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Internal server error'
            });
        }
    }

    async GetAllProduct(req, res) {
        try {
            const product = await Product.find().populate('Category_id').populate('Review');
            return res.status(200).json({
                statusCode: 200,
                message: 'success',
                data: product
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Internal server error'
            });
        }
    }

    async GetProductById(req, res) {
        try {
            const id = req.params?.id;
            if (!isValidObjectId(id)) {
                return res.status(400).json({
                    statusCode: 400,
                    message: 'Invalit ObjectID'
                });
            }
            const product = await Product.findById(id).populate('Category_id').populate('Review');;
            if (!product) {
                return res.status(404).json({
                    statusCode: 404,
                    message: 'Not found'
                });
            }
            return res.status(200).json({
                statusCode: 200,
                message: 'success',
                data: product
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Internal server error'
            });
        }
    }

    async updateProduct(req, res) {
        try {
            const id = req.params?.id;
            if (!isValidObjectId(id)) {
                return res.status(400).json({
                    statusCode: 400,
                    message: 'Invalit ObjectID'
                });
            }
            const updatedProduct = await Product.findByIdAndUpdate(id, req.body, { new: true });
            if (!updatedProduct) {
                return res.status(404).json({
                    statusCode: 404,
                    message: 'Not found'
                });
            }
            const product = await Product.findById(id);
            return res.status(200).json({
                statusCode: 200,
                message: 'success',
                data: product
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Internal server error'
            });
        }
    }

    async deleteProduct(req, res) {
        try {
            const id = req.params?.id;
            if (!isValidObjectId(id)) {
                return res.status(400).json({
                    statusCode: 400,
                    message: 'Invalit ObjectID'
                });
            }
            const product = await Product.findByIdAndDelete(id);
            if (!product) {
                return res.status(404).json({
                    statusCode: 404,
                    message: 'Not found'
                });
            }
            return res.status(200).json({
                statusCode: 200,
                message: 'success',
                data: {}
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Internal server error'
            });
        }
    }
}