import jwt from 'jsonwebtoken';
import redisClient from '../services/redis.service.js';

export const authUser = async(req, res, next) => {
  console.log("Inside authUser middleware");

  try {
    const authHeader = req.headers.authorization;
    console.log("Authorization Header:", authHeader);

    const token = req.cookies?.token || (authHeader?.startsWith('Bearer ') && authHeader.split(' ')[1]);
    console.log("Extracted Token:", token);

    if (!token) {
      console.log("No token found");
      return res.status(401).json({ error: 'UNAUTHORIZED! No token provided.' });
    }

    const isBlackListed = await redisClient.get(token);//agr token redis k andr mila h tho vo blacklisted h , usko acess krne mt dena

    if (isBlackListed) {

      res.cookie('token' , ''); //clearing cookie

      return res.status(401).send({error:'Unauthorized User'})
    }

    console.log("JWT_SECRET:", process.env.JWT_SECRET);

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (verifyError) {
      console.error("JWT verification failed:", verifyError.message);
      return res.status(401).json({ error: 'Invalid or expired token' });
    }


    req.user = decoded;
    console.log("Decoded user:", decoded);
    
    
    next();
  } catch (error) {
    console.error("Middleware error:", error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};
