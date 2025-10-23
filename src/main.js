import express from 'express';
import { config } from 'dotenv';
import { ConnectDB } from './db/index.js';
import CategoryRouter from './routes/category.routes.js';
import ProductRouter from './routes/product.routes.js';
import ReviewRouter from './routes/review.routes.js';
config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

await ConnectDB();

app.use(express.json());

app.use('/Category',CategoryRouter);
app.use('/Product', ProductRouter);
app.use('/Review', ReviewRouter);

app.listen(PORT, () => console.log('Server is running on port', PORT));