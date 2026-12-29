exports.sendInternalError = (res, error, context) => {
    console.error(`${context} failed:`, error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
};
