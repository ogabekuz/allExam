import Category from '../models/category.model.js';
import { BaseController } from './base.controller.js';
import { AppError } from '../error/AppError.js';
import { successRes } from '../utils/success-res.js';

class CategoryController extends BaseController {
   constructor() {
       super(Category, []);
   }

   async createCategory(req, res, next) {
       try {
           const { name } = req.body;
           const existsCategory = await Category.findOne({ name });
           if (existsCategory) {
               throw new AppError('Category name already exists', 409);
           }
           
           const category = await Category.create({
               ...req.body,
               image: req?.file?.filename ?? ''
           });
           return successRes(res, category, 201);
       } catch (error) {
           next(error);
       }
   }

   async updateCategory(req, res, next) {
       try {
           const { id } = req.params;
           const { name } = req.body;
           
           if (name) {
               const existsCategory = await Category.findOne({ 
                   name, 
                   _id: { $ne: id } 
               });
               if (existsCategory) {
                   throw new AppError('Category name already exists', 409);
               }
           }

           const updateData = { ...req.body };
           if (req?.file?.filename) {
               updateData.image = req.file.filename;
           }

           const category = await Category.findByIdAndUpdate(id, updateData, { new: true });
           
           if (!category) {
               throw new AppError('Category not found', 404);
           }
           
           return successRes(res, category);
       } catch (error) {
           next(error);
       }
   }

   async getCategoriesBySearch(req, res, next) {
       try {
           const { search } = req.query;
           let query = {};
           
           if (search) {
               query.name = { $regex: search, $options: 'i' };
           }

           const categories = await Category.find(query).sort({ name: 1 });
           return successRes(res, categories);
       } catch (error) {
           next(error);
       }
   }
}

export default new CategoryController();