import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import env from '../config/env';
import * as authService from '../services/auth.service';
import logger from '../utils/logger';
import { ZodType } from 'zod';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user: {
        sub: string;
        email: string;
        firstName: string;
        lastName: string;
        role: string;
        isEmailVerified: boolean;
      };
    }
  }
}

/**
 * Middleware to authenticate requests using JWT
 */
export const verifyToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from headers
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

    if (!token) {
      res.status(401).json({ message: 'Authentication token is required' });
      return;
    }

    // Verify token
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as {
        sub: string;
        email: string;
        firstName: string;
        lastName: string;
        role: string;
        isEmailVerified: boolean;
      };
      logger.info(`Decoded token: ${JSON.stringify(decoded)}`);
      // Attach user to request with all the payload data
      req.user = {
        sub: decoded.sub,
        email: decoded.email,
        firstName: decoded.firstName,
        lastName: decoded.lastName,
        role: decoded.role,
        isEmailVerified: decoded.isEmailVerified
      };
      
      const user = await authService.findUserById(decoded.sub);
      if (!user) {
        res.status(401).json({ message: 'User not found' });
        return;
      }
      
      next();
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
      logger.error(`Token expired: ${error.message}`);
      res.status(401).json({ message: 'Token expired, please login again' });
      } else if (error instanceof jwt.JsonWebTokenError) {
      logger.error(`Invalid token: ${error.message}`);
      res.status(401).json({ message: 'Invalid token' });
      } else {
      logger.error(`Token verification failed: ${error}`);
      res.status(401).json({ message: 'Token verification failed' });
      }
      return;
    }
  } catch (error) {
    logger.error(`Authentication middleware error: ${error}`);
    res.status(500).json({ message: 'Authentication failed' });
    return;
  }
};
// Also fix the checkRole middleware
// export const checkRole = (roles: string[]) => {
//   return (req: Request, res: Response, next: NextFunction) => {
//     if (!req.user) {
//       res.status(403).json({ message: 'Forbidden' });
//       return
//     }


//     const userRoles = req.user.roles;
//     const hasRole = roles.some(role => userRoles.includes(role));
//     if (!hasRole) {
//       res.status(403).json({ message: 'Forbidden' });
//       return
//     }
//     next();
//   };
// };



export function validateData(schema: ZodType<any, any, any>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
}



// export function VerifyLambdaFunctionApiKey(
//   req: Request,
//   res: Response,
//   next: NextFunction
// ): void {
//   // Extract API key from Authorization header (Bearer token format)
//   const authHeader = req.headers.authorization;
//   logger.info(`Authorization header: ${authHeader}`);
//   const apiKey = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
//   if (!apiKey) {
//     res.status(401).json({ message: 'API key is required' });
//     return
//   }

//   if (apiKey !== process.env.LAMBDA_API_KEY) {
//      res.status(403).json({ message: 'Forbidden' });
//      return
//   }

//   next();
// }