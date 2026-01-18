import express from 'express';
import { changePassword, getCurrentUser, loginUser, registerUser, updateUserProfile } from '../controllers/userController.js';
import authMiddleware from '../middleware/auth.js';

const userRouter = express.Router();

//Public Rourtes
userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);

// private Routes

userRouter.get('/me',authMiddleware, getCurrentUser);
userRouter.put('/profile',authMiddleware, updateUserProfile);
userRouter.put('/password',authMiddleware, changePassword);

export default userRouter;