// jwt module
const jwt = require("jsonwebtoken");
// secret key
require("dotenv").config();

const jwtGen = (email, userid) => {
    const payload = { email, userid }
    const secret = process.env.JWT_SECRET || process.env.KEY;
    if (!secret) throw new Error('JWT secret not configured');
    return jwt.sign(payload, secret, {expiresIn : '1h'});
}
module.exports = jwtGen;