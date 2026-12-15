const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const sendEmail = require("../utils/emailService");
const resetPasswordEmailHtml = require("../utils/resetPasswordEmail");

const SALT_ROUNDS = 10;
const RESET_TOKEN_EXPIRES_MS = 60 * 60 * 1000; // שעה

// יצירת טוקן
function generateToken(user) {
  return jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
}

// הרשמת משתמש
const register = async (req, res) => {
  try {
    const { email, password, registerCode } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "יש להזין אימייל וסיסמה" });
    }

    if (registerCode !== process.env.REGISTER_CODE) {
      return res.status(403).json({ message: "קוד הרשמה שגוי" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "משתמש עם אימייל זה כבר קיים" });
    }

    const role = "user";

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const newUser = await User.create({ email, password: hashedPassword, role, username: req.body.username });

    const token = generateToken(newUser);
    res.status(201).json({ token });
  } catch (error) {
    res.status(500).json({ message: "ההרשמה נכשלה" });
  }
};

// התחברות למערכת
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "יש להזין אימייל וסיסמה" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "אימייל או סיסמה שגויים" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "אימייל או סיסמה שגויים" });
    }

    const token = generateToken(user);
    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json({ message: "ההתחברות נכשלה" });
  }
};

// שליפת פרטי המשתמש
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "משתמש לא נמצא" });
    }

    res.status(200).json({ email: user.email, createdAt: user.createdAt, username: user.username, role: user.role });
  } catch (error) {
    res.status(500).json({ message: "שליפת פרטי המשתמש נכשלה" });
  }
};

// שליחת קישור לאיפוס סיסמה
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      user.resetPasswordToken = resetToken;
      user.resetPasswordExpires = Date.now() + RESET_TOKEN_EXPIRES_MS;
      await user.save();

      const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
      const resetLink = `${clientUrl}/reset-password/${resetToken}`;
      await sendEmail(user.email, "איפוס סיסמה - SmartStock", resetPasswordEmailHtml(resetLink));
    }

    res.status(200).json({ message: "אם קיים משתמש עם אימייל זה, נשלח אליו קישור לאיפוס סיסמה" });
  } catch (error) {
    res.status(500).json({ message: "שליחת קישור לאיפוס נכשלה" });
  }
};

// איפוס סיסמה
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: "יש להזין סיסמה חדשה" });
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) {
      return res.status(400).json({ message: "הקישור לאיפוס אינו תקין או שפג תוקפו" });
    }

    user.password = await bcrypt.hash(password, SALT_ROUNDS);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const authToken = generateToken(user);
    res.status(200).json({ token: authToken });
  } catch (error) {
    res.status(500).json({ message: "איפוס הסיסמה נכשל" });
  }
};

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
};
