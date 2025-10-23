import Category from "../model/category.model.js";
import { isValidObjectId } from "mongoose";

export class CategoryController {
    async CreateCategory(req, res) {
        try {
            const newCategory = await Category.create(req.body);
            return res.status(201).json({
                statusCode: 201,
                message: 'success',
                data: newCategory
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Interval server error'
            });
        }
    }

    async GetAllCategory(req, res) {
        try {
            const groups = await Category.find().populate({
                path: 'Product',
                populate: {
                    path: 'Review'
                }
            });
            return res.status(200).json({
                statusCode: 200,
                message: 'success',
                data: groups
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Interval server error'
            });
        }
    }

    async GetCategoryById(req, res) {
        try {
            const id = req.params?.id;
            if (!isValidObjectId(id)) {
                return res.status(400).json({
                    statusCode: 400,
                    message: 'Invalit ObjectId'
                });
            }
            const groups = await Category.findById(id).populate({
                path: 'Product',
                populate: {
                    path: 'Review'
                }
            });
            if (!groups) {
                return res.status(404).json({
                    statusCode: 404,
                    message: 'Not found'
                });
            }
            return res.status(200).json({
                statusCode: 200,
                message: 'success',
                data: groups
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Interval server error'
            });
        }
    }

    async UpdateCategory(req, res) {
        try {
            const id = req.params?.id;
            if (!isValidObjectId(id)) {
                return res.status(400).json({
                    statusCode: 400,
                    message: 'Incalit ObjectId'
                });
            }
            const groups = Category.findById(id);
            if (!groups) {
                return res.status(404).json({
                    statusCode: 404,
                    message: 'Not found'
                });
            }
            const updateGroups = await Category.findByIdAndUpdate(id, req.body, { new: true }).populate({
                path: 'Product',
                populate: {
                    path: 'Review'
                }
            });
            return res.status(200).json({
                statusCode: 200,
                message: 'success',
                data: updateGroups
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Interval server error'
            });
        }
    }

    async deleteCategory(req, res) {
        try {
            const id = req.params?.id;
            if (!isValidObjectId(id)) {
                return res.status(400).json({
                    statusCode: 400,
                    message: 'Invalit ObjectId'
                });
            }
            const groups = Category.findById(id);
            if (!groups) {
                return res.status(404).json({
                    statusCode: 404,
                    message: 'Not found'
                });
            }
            await Category.findByIdAndDelete(id);
            return res.status(200).json({
                statusCode: 200,
                message: 'success',
                data: {}
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Interval server error'
            });
        }
    }
}