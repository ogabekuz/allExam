import { AppError } from '../error/AppError.js';
import { successRes } from '../utils/success-res.js';

export class BaseController {
    constructor(model, populate = []) {
        this.model = model;
        this.populate = populate;
    }

    async getAll(req, res, next) {
        try {
            const { page = 1, limit = 10, search = '' } = req.query;
            const skip = (page - 1) * limit;
            
            let query = {};
            if (search) {
                query = { $text: { $search: search } };
            }

            const data = await this.model
                .find(query)
                .populate(this.populate)
                .skip(skip)
                .limit(parseInt(limit))
                .sort({ createdAt: -1 });

            const total = await this.model.countDocuments(query);
            
            return successRes(res, {
                data,
                pagination: {
                    current: parseInt(page),
                    total: Math.ceil(total / limit),
                    count: data.length,
                    totalCount: total
                }
            });
        } catch (error) {
            next(error);
        }
    }

    async getById(req, res, next) {
        try {
            const { id } = req.params;
            const data = await this.model.findById(id).populate(this.populate);
            
            if (!data) {
                throw new AppError('Data not found', 404);
            }
            
            return successRes(res, data);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const data = await this.model.create(req.body);
            return successRes(res, data, 201);
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const { id } = req.params;
            const data = await this.model.findByIdAndUpdate(id, req.body, { new: true });
            
            if (!data) {
                throw new AppError('Data not found', 404);
            }
            
            return successRes(res, data);
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const { id } = req.params;
            const data = await this.model.findByIdAndDelete(id);
            
            if (!data) {
                throw new AppError('Data not found', 404);
            }
            
            return successRes(res, { message: 'Successfully deleted' });
        } catch (error) {
            next(error);
        }
    }
}