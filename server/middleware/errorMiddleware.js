const errorMiddleware = (err,req,res,next) => {
    const statuscode = err.statusCode || 500;
    res.status(statuscode).json({
        success:false,
        message: err.message || "Internal Server Error",
        errors: err.errors || [],
    })
}

export defaut errorMiddleware