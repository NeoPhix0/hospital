import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../config/data-source";
import { User } from "../entities/user.entity";
import { hashPassword, comparePassword } from "../utils/password";
import { generateToken } from "../utils/jwt";
import { NotFoundError, UnauthorizedError, ForbiddenError, ConflictError, InternalServerError } from "../exceptions/AppError";
import logger from "../config/logger";

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOneBy({ email });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid credentials");
    }

    if (!user.isActive) {
      throw new ForbiddenError("User account is inactive");
    }

    if (!user.id || !user.role) {
      throw new InternalServerError("User data is incomplete");
    }

    const token = generateToken({ userId: user.id, role: user.role });

    logger.info({
      message: 'User login successful',
      userId: user.id,
      email: user.email,
    });

    return res.status(200).json({ message: "Login successful", token });
  } catch (error) {
    next(error);
  }
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, role } = req.body;

    const userRepository = AppDataSource.getRepository(User);
    const existingUser = await userRepository.findOneBy({ email });

    if (existingUser) {
      throw new ConflictError("Email already in use");
    }

    const hashedPassword = await hashPassword(password);

    const newUser = userRepository.create({ email, password: hashedPassword, role, isActive: true });
    await userRepository.save(newUser);

    logger.info({
      message: 'New user registered',
      email: newUser.email,
      role: newUser.role,
    });

    return res.status(201).json({
      message: "User created successfully",
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });
  } catch (error) {
    next(error);
  }
};