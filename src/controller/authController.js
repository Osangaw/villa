import User from "../model/userModel.js";
import cryptoHash from 'crypto'
import { signUpValidator, signInValidator } from "../validator/authValidator.js";
//import { formatZodError } from "../utils/errorMessage.js";
import { generateRandomNumber } from "../utils/randomNumber.js";
import generateTokenAndSetCookie from "../utils/generateTokenAndSetCookie.js";


function hashValue(value) {
    const hash = cryptoHash.createHash('sha256')
    hash.update(value)
    return hash.digest('hex')
}

function comparePasswords(inputPassword, hashedPassword) {
    return hashedPassword(inputPassword) === hashedPassword
}
export const signUp = async (req, res) => {
    const { name, password, confirmPassword, email, phoneNumber } = req.body;

    try {
        const signUpData = signUpValidator.safeParse(req.body);
        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Password and confirm password do not match" });
        }

        const userExists = await User.findOne({ $or: [ { email }, { phoneNumber }] });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }
        const encryption = hashValue(password)
        const userId = generateRandomNumber(6)


        const user = new User({
            name,
            password: hashValue(password),
            email,
            userId,
            phoneNumber
        });

        await user.save();
       
        console.log("User registered successfully", user);
        return res.status(200).json({ message: 'User registered successfully' });
        
        
    } catch (error) {
       
        return res.status(400).json({ message: error.message });
    }
};
export default signUp