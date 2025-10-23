import { Router } from "express";
import { ProductClass } from '../controllers/product.controller.js';

const router = Router();
const connect = new ProductClass();

router 
    .post('/', connect.CreateProduct)
    .get('/', connect.GetAllProduct)
    .get('/:id', connect.GetProductById)
    .patch('/:id', connect.updateProduct)
    .delete('/:id', connect.deleteProduct)


export default router;