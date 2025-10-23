import { Router } from "express";
import { CategoryController } from '../controllers/category.controller.js';

const router = Router();
const controller = new CategoryController();

router
    .post('/', controller.CreateCategory)
    .get('/', controller.GetAllCategory)
    .get('/:id', controller.GetCategoryById)
    .patch('/:id', controller.UpdateCategory)
    .delete('/:id', controller.deleteCategory)


export default router;