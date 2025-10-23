import { connect } from "mongoose";
import { config } from "dotenv";
config();

export const ConnectDB = async () => {
    try {
        await connect(process.env.MONGO_URL);
        console.log('Connected to database cuccessfully')
    } catch (error) {
        console.log('Error connecting to database', error);
        process.exit(1);
    }
}