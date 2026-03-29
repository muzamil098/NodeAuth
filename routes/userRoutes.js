const express = require("express");
const userController = require("../controllers/userController");

const router = express.Router();

router.route("/register").post(userController.createUser);
router.route("/login").post(userController.loginUser);
router.route("/resetPassword").post(userController.resetPassword);
router.route("/forgotPassword").post(userController.forgotPassword);
router.route("/resetPassword/:token").patch(userController.resetPassword);

module.exports = router;
