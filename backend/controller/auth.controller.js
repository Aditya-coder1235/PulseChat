const User = require('../models/user.model');
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');

exports.signupUser = async (req, res) => {
    try {
        let {name,email,password,avatar}=req.body;

        if(!name || !email || !password){
            return res.status(400).json({message:"All fields are required!"});
        }

        let user=await User.findOne({email});
        if(user){
            return res.status(400).json({message:"User already exists"});
        }

        let hashPassword=await bcrypt.hash(password,13);

        let newUser=new User({name,email,password:hashPassword,avatar});

        await newUser.save()

        res.status(201).json({message:"User signup success!"});

    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
}

exports.loginUser = async (req, res) => {
    try {

        let {email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        let isMatched = await bcrypt.compare(password,user.password);
        if (!isMatched) {
            return res.status(400).json({ message: "Invalid credentials!" });
        }

        let token=jwt.sign(
            {id:user._id},
            process.env.JWT_SECRET,
            {expiresIn:'2d'}
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: false, 
            maxAge: 2 * 24 * 60 * 60 * 1000
        });

        res.json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
}

exports.logoutUser = async (req, res) => {
    try {
        res.clearCookie("token",{
            httpOnly: true,
            secure: false,
            maxAge: 2 * 24 * 60 * 60 * 1000
        });

        res.json({ message: "Logout successful" });


    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
}

exports.getAllUsers = async (req, res) => {
    try {
        let users=await User.find()

        res.status(200).json(users)

    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
}