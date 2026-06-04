// Authorize user request
const jwt = require("jsonwebtoken")
require("dotenv").config()

// Demo mode: set DEMO_MODE=true in .env to bypass auth for testing
module.exports = (req, res, next) => {
    try {
        if (process.env.DEMO_MODE === 'true') {
            console.warn('DEMO_MODE enabled: skipping authorization checks')
            return next()
        }

        // token must present in each request header
        const token = req.header('token');

        // if there is not token, throw error
        if(!token) return res.status(401).send({ message: 'Unauthorized!' });

        const secret = process.env.JWT_SECRET || process.env.KEY;
        jwt.verify(token, secret);
        return next();
    } catch (e) {
        // if there is malformed token, throw error
        return res.status(401).send({ message: 'Unauthorized!' });
    }
}