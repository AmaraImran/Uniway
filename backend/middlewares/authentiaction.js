const jwt = require('jsonwebtoken');

exports.Auth = (req, res, next) => {
    if (!req.headers.authorization) {
        return res.status(401).json({ success: false, message: "Authorization header missing" });
    }

    const [scheme, token] = req.headers.authorization.split(' ');
    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ success: false, message: "Invalid authorization header" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        return next();
    } catch (error) {
        return res.status(401).json({ success: false, message: "Invalid token" });
    }
};

exports.requireRole = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ success: false, message: "Forbidden" });
    }
    return next();
};
