import * as userService from '../services/user.service.js';
import { validationResult } from 'express-validator';
import userModel from '../models/user.model.js';
import redisClient from '../services/redis.service.js';

export const createUserController = async(req ,res) => {
   console.log("Incoming registration:", req.body);

   const errors = validationResult(req);
   if(!errors.isEmpty()){
    return res.status(400).json({errors:errors.array()});
   }
   try{
       const user = await userService.createUser(req.body);
    //   token
      const token = user.generateJWT();

      delete user._doc.password; //password ko response se hata rahe h

        res.status(201).json({user , token});
   }
   catch(error){
          res.status(400).send(error.message);
   }
}


export const loginController = async(req,res) => {
   const errors = validationResult(req);
   if(!errors.isEmpty()){return res.status(400).json({errors:errors.array()})};
   try{
     const {email,password} = req.body;
const user = await userModel.findOne({ email }).select("+password");

     if(!user){
      return res.status(401).json({
         errors:'invalid credentials, no such user exists , register first!'
      })
     }

     const isMatch = await user.isValidPassword(password);

     if(!isMatch){
      return res.status(401).json({
         errors:'invalid credentials, password does not match'
      })
     }

     const token = user.generateJWT();

      delete user._doc.password; //password ko response se hata rahe h


     res.status(200).json({user,token});//user and token dono bhej rahe h

   }
   catch(error){
      res.status(400).send(error.message);
   }
}


// export const profileController = async(req,res) => {
// console.log("Inside profileController");
// console.log("Decoded user:", req.user);

//    console.log(req.user); //req.user ka access mil gaya authuser middleware se

//    res.status(200).json({
//       user:req.user
//    })
// }

export const profileController = async (req, res) => {
  console.log("Inside profileController");
  res.status(200).json({ message: "Profile route working" });
};


export const logoutController = async (req, res) => {
  try {
    // Sahi tarika: req.cookies aur req.headers dono check karo
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(400).json({ error: "No token provided" });
    }

    // Token ko blacklist/expire kar do Redis me
    await redisClient.set(token, "logout", "EX", 24 * 60 * 60); // 24 hours

    // Cookie clear kar do (optional)
    res.clearCookie("token");

    res.status(200).json({ message: "Successfully logged out" });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


export const getAllUsersController = async (req, res) => {
  try{

    const loggedInUser = await userModel.findOne({
      email : req.user.email
    })
   
    const allUsers = await userService.getAllUsers({userId : loggedInUser._id});

    return res.status(200).json({
      users:allUsers
    })
  }
  catch(error){
    console.error(error);
    res.status(400).send(error.message);
  }
}