import jwt from 'jsonwebtoken';
import Kisan from '../models/Kisan.js';
import { getJwtSecret } from '../config/jwtSecret.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies.fasal_token) {
    token = req.cookies.fasal_token;
  } 
  
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = await Kisan.findById(decoded.id).select('-pin');
    
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};
