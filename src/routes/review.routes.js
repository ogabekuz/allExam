import { Router } from "express";
import { ReviewClass } from '../controllers/review.controller.js';

const router = Router();
const review = new ReviewClass();

router 
    .post('/', review.CreateReview)
    .get('/', review.GetAllReview)
    .get('/:id', review.GetReviewById)
    .patch('/:id', review.updateReview)
    .delete('/:id', review.deleteReview)

export default router;