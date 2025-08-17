const User = require("../models/User");
const jwt = require("jsonwebtoken")

const generateToken = (id,role)=>{
    return jwt.sign({id,role},process.env.JWT_SECRET,{expiresIn:"3d"});
};


exports.registerUser = async (req,res)=>{
    try{
        const { name ,email , password,role }=req.body;

        const userExits = await User.findOne({email});
        if(userExits) return res.status(400).json({message:"User already exits"});

        const user = await User.create({
            name,email,password,role
        });
        res.status(201).json({
            _id:user._id,
            name:user.name,
            email:user.email,
            role:user.role,
            token:generateToken(user._id,user.role)
        });

    }catch(error){
        res.status(500).json({message:error.message});
    }
};

exports.loginUser = async(req,res)=>{
    try{
        const {email,password} =req.body;
        const user = await User.findOne({email});
        if(!user) return res.status(400).json({message:"Invalid email"});

        const isMatch = await user.matchPassword(password);
        if(!isMatch) return res.status(400).json({message:"Invalid password"})
        
        res.json({
            _id:user.id,
            name:user.name,
            email:user.email,
            role:user.role,
            token:generateToken(user._id,user.role)
        });
    }catch(err){
        res.status(500).json({message:error.message});
    }
};