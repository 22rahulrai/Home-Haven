const jwt = require("jsonwebtoken");

/* Require a valid "Authorization: Bearer <token>" header */
const verifyToken = (req, res, next) => {
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    return res.status(401).json({ message: "Please log in again." });
  }
  next();
};

/* Only let users access their own /:userId routes. Use after verifyToken */
const requireSelf = (req, res, next) => {
  if (req.userId !== req.params.userId) {
    return res.status(403).json({ message: "Not allowed." });
  }
  next();
};

module.exports = { verifyToken, requireSelf };
