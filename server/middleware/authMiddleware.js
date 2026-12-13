const jwt = require("jsonwebtoken");
const User = require("../models/User");

// מוודא שהבקשה מגיעה עם טוקן (JWT) תקין ב-Header לפני שממשיכים לראוט המבוקש,
// ושהמשתמש שהטוקן שייך לו עדיין קיים ב-DB (למשל לא נמחק אחרי שהטוקן הונפק)
// אם הטוקן חסר/לא תקין/המשתמש לא קיים - עוצר את הבקשה עם 401 ולא קורא ל-next()
async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "יש להתחבר כדי לבצע פעולה זו" });
  }

  const token = authHeader.split(" ")[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "פג תוקף ההתחברות - יש להתחבר מחדש" });
  }

  try {
    const userExists = await User.exists({ _id: decoded.id });
    if (!userExists) {
      return res.status(401).json({ message: "המשתמש אינו קיים - יש להתחבר מחדש" });
    }
  } catch (error) {
    return res.status(500).json({ message: "כישלון באימות ההתחברות" });
  }

  req.user = decoded;
  next();
}

module.exports = authMiddleware;
