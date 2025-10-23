import Review from "../model/review.model.js";
import { isValidObjectId } from "mongoose";

export class ReviewClass {
    async CreateReview(req, res) {
        try {
            const newReview = await Review.create(req.body);
            return res.status(201).json({
                statusCode: 201,
                message: 'DONE',
                data: newReview
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Internal server error'
            });
        }
    }

    async GetAllReview(req, res) {
        try {
            const review = await Review.find().populate(
                {
                    path: 'Product_id',
                    populate: { path: "Category_id" }
                });
            return res.status(200).json({
                statusCode: 200,
                message: 'DONE',
                data: review
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Internal server error'
            });
        }
    }

    async GetReviewById(req, res) {
        try {
            const id = req.params?.id;
            if (!isValidObjectId(id)) {
                return res.status(400).json({
                    statusCode: 400,
                    message: 'Invalit ObjectID'
                });
            }
            const review = await Review.findById(id).populate(
                {
                    path: 'Product_id',
                    populate: { path: "Category_id" }
                });
            if (!review) {
                return res.status(404).json({
                    statusCode: 404,
                    message: 'Not found'
                });
            }
            return res.status(200).json({
                statusCode: 200,
                message: 'DONE',
                data: review
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Internal server error'
            });
        }
    }

    async updateReview(req, res) {
        try {
            const id = req.params?.id;
            if (!isValidObjectId(id)) {
                return res.status(400).json({
                    statusCode: 400,
                    message: 'Invalit ObjectID'
                });
            }
            const updatedReview = await Review.findByIdAndUpdate(id, req.body, { new: true });
            if (!updatedReview) {
                return res.status(404).json({
                    statusCode: 404,
                    message: 'Not found'
                });
            }
            const review = await Review.findById(id).populate('Product_id');
            return res.status(200).json({
                statusCode: 200,
                message: 'DONE',
                data: review
            });
        } catch (error) {
            return res.status(500).json({
                statusCode: 500,
                message: error.message || 'Internal server error'
            });
        }
    }

    async deleteReview(req, res) {
        try {
            const id = req.params?.id;
            if (!isValidObjectId(id)) {
                return res.status(400).json({
                    statusCode: 400,
                    message: 'Invalit ObjectID'
                });
            }
            const review = await Review.findByIdAndDelete(id).populate('Product_id');
            if (!review) {
                return res.status(404).json({
                    statusCode: 404,
                    message: 'Not found'
                });
            }
            return res.status(200).json({
                statusCode: 200,
                message: 'DONE',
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