export const successRes = (res, data, statusCode = 200) => {
    return res.status(statusCode).json({
        success: true,
        statusCode,
        data
    });
};