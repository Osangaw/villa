import User from "../model/userModel.js";
import cryptoHash from "crypto";
import {
  signUpValidator,
  signInValidator,
} from "../validator/authValidator.js";
import { formatZodError } from "../utils/errorMessage.js";
import { generateRandomNumber } from "../utils/randomNumber.js";
import generateTokenAndSetCookie from "../utils/generateTokenAndSetCookie.js";

function hashValue(value) {
  const hash = cryptoHash.createHash("sha256");
  hash.update(value);
  return hash.digest("hex");
}

function comparePasswords(inputPassword, hashedPassword) {
  const inputHashed = hashValue(inputPassword);
  return inputHashed === hashedPassword;
}
export const signUp = async (req, res) => {
  const registerResults = signUpValidator.safeParse(req.body);
  if (!registerResults.success) {
    return res.status(400).json(formatZodError(registerResults.error.issues));
  }
  try {
    const { email, phoneNumber} = req.body;
    const user = await User.findOne({ email });
    if (user) {
      res.status(409).json({ message: "user already exist`s" });
    } else {
      const { name, password, confirmPassword, email } = req.body;

      if (password !== confirmPassword) {
        return res
          .status(403)
          .json({ message: "password and confirmPassword do not match" });
      }
      const encryption = hashValue(password, confirmPassword);
      const newUser = new User({
        name,
        password: encryption,
        email,
        phoneNumber,
      });

      await newUser.save();

      const accessToken = generateTokenAndSetCookie(newUser._id, res);

      res
        .status(200)
        .json({ message: "User registered succesfully", accessToken });
      console.log("User registered succesfully", newUser);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
    console.log(error.message);
  }
};

export const signIn = async (req, res) => {
  const loginResults = signInValidator.safeParse(req.body);
  if (!loginResults) {
    return res.status(400).json(formatZodError(loginResults.error.issues));
  }
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User with email not found!" });
    }
    const comparePass = comparePasswords(password, user.password);
    if (!comparePass) {
      res.status(400).json({ message: "Password is incorrect" });
    }
    const accessToken = generateTokenAndSetCookie(user._id, res);

    res.status(200).json({ message: "Login Successful", accessToken });
    console.log(`User with email ${email} signed in successfully`, accessToken);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
