const bcrypt = require("bcrypt");
const User = require("../Models/userModel");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

async function createUser(req, res, next) {
  try {
    const { fullName, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = {
      fullName,
      email,
      password: hashedPassword,
    };
    await User.create(newUser);
    res
      .status(200)
      .json({ status: "success", message: "user created successfully" });
  } catch (error) {
    res.status(400).json({ status: "failure", message: error });
  }
}

async function loginUser(req, res, next) {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      res.status(400).json({
        status: "failure",
        message: "Email or password not entered found!",
      });
      return;
    }
    const user = await User.findOne({ email });

    console.log(user);
    if (!user) {
      res.status(400).json({ status: "Failure", message: "User not found!" });
      return;
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res
        .status(400)
        .json({ status: "failure", message: "user not matched" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    res.status(200).json({ status: "Success", data: { token } });
  } catch (error) {
    res.status(400).json({ status: "failure", message: error.message });
  }
}

async function resetPassword(req, res, next) {
  const { token } = req.params;
  try {
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });
    if (!user) {
      return res.status(400).json({ message: "Token invalid or expired" });
    }
    const hashedPassword = await bcrypt.hash(req.body.password, 12);
    user.password = hashedPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    res.status(200).json({
      status: "success",
      message: "Password reset successful",
    });
  } catch (error) {
    res.status(400).json({ status: "failure", message: error.message });
  }
}

const forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res
        .status(404)
        .json({ status: "failure", message: "user not found" });
    }
    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    res.status(200).json({ status: "success", resetToken });
  } catch (error) {
    res.status(400).json({ status: "failure", message: error.message });
  }
};

module.exports = { createUser, loginUser, resetPassword, forgotPassword };
