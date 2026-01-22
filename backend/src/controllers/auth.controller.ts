import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../config/data-source";
import { User } from "../entities/user.entity";
import { Student } from "../entities/student.entity";
import { Doctor } from "../entities/doctor.entity";
import { Hospital } from "../entities/hospital.entity";
import { UserRole } from "../enums/userRole.enum";
import { hashPassword, comparePassword } from "../utils/password";
import { generateToken } from "../utils/jwt";
import { NotFoundError, UnauthorizedError, ForbiddenError, ConflictError, InternalServerError, BadRequestError } from "../exceptions/AppError";
import logger from "../config/logger";

const toFrontendRole = (role: UserRole): "STUDENT" | "DOCTOR" | "HOSPITAL" | "ADMIN" => {
  switch (role) {
    case UserRole.STUDENT:
      return "STUDENT";
    case UserRole.DOCTOR:
      return "DOCTOR";
    case UserRole.HOSPITAL:
      return "HOSPITAL";
    case UserRole.ADMIN:
      return "ADMIN";
  }
};

const parseUserRole = (role: unknown): UserRole => {
  if (typeof role !== "string" || !role.trim()) return UserRole.STUDENT;
  const r = role.trim();

  if (r === UserRole.STUDENT || r.toLowerCase() === "student") return UserRole.STUDENT;
  if (r === UserRole.DOCTOR || r.toLowerCase() === "doctor") return UserRole.DOCTOR;
  if (r === UserRole.HOSPITAL || r.toLowerCase() === "hospital") return UserRole.HOSPITAL;
  if (r === UserRole.ADMIN || r.toLowerCase() === "admin") return UserRole.ADMIN;

  return UserRole.STUDENT;
};

type AuthUserPayload = {
  id: number;
  email: string;
  role: "STUDENT" | "DOCTOR" | "HOSPITAL" | "ADMIN";
  firstName: string;
  lastName: string;
};

const buildAuthUserPayload = async (user: User): Promise<AuthUserPayload> => {
  const base: AuthUserPayload = {
    id: user.id,
    email: user.email,
    role: toFrontendRole(user.role as UserRole),
    firstName: "",
    lastName: "",
  };

  if (user.role === UserRole.STUDENT) {
    const studentRepository = AppDataSource.getRepository(Student);
    const student = await studentRepository.findOne({
      where: { user: { id: user.id } },
      relations: ["user"],
    });
    if (student) {
      return {
        ...base,
        firstName: student.firstName,
        lastName: student.lastName,
      };
    }
  }

  if (user.role === UserRole.DOCTOR) {
    const doctorRepository = AppDataSource.getRepository(Doctor);
    const doctor = await doctorRepository.findOne({
      where: { user: { id: user.id } },
      relations: ["user"],
    });
    if (doctor) {
      return {
        ...base,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
      };
    }
  }

  if (user.role === UserRole.HOSPITAL) {
    const hospitalRepository = AppDataSource.getRepository(Hospital);
    const hospital = await hospitalRepository.findOne({
      where: { user: { id: user.id } },
      relations: ["user"],
    });
    if (hospital) {
      return {
        ...base,
        firstName: hospital.name,
        lastName: "",
      };
    }
  }

  if (user.role === UserRole.ADMIN) {
    return {
      ...base,
      firstName: "Admin",
      lastName: "",
    };
  }

  return base;
};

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
    const authUser = await buildAuthUserPayload(user);

    logger.info({
      message: 'User login successful',
      userId: user.id,
      email: user.email,
    });

    return res.status(200).json({ message: "Login successful", token, user: authUser });
  } catch (error) {
    next(error);
  }
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, firstName, lastName, role } = req.body;

    const normalizedRole = parseUserRole(role);

    if (normalizedRole !== UserRole.STUDENT) {
      throw new ForbiddenError("Only STUDENT self-registration is allowed");
    }

    if (!firstName || !lastName) {
      throw new BadRequestError("First name and last name are required");
    }

    const userRepository = AppDataSource.getRepository(User);
    const existingUser = await userRepository.findOneBy({ email });

    if (existingUser) {
      throw new ConflictError("Email already in use");
    }

    const hashedPassword = await hashPassword(password);

    const newUser = userRepository.create({ email, password: hashedPassword, role: normalizedRole, isActive: true });
    await userRepository.save(newUser);

    const studentRepository = AppDataSource.getRepository(Student);
    const student = studentRepository.create({
      user: newUser,
      firstName,
      lastName,
    });
    await studentRepository.save(student);

    const token = generateToken({ userId: newUser.id, role: newUser.role });
    const authUser = await buildAuthUserPayload(newUser);

    logger.info({
      message: 'New user registered',
      email: newUser.email,
      role: newUser.role,
    });

    return res.status(201).json({ message: "User created successfully", token, user: authUser });
  } catch (error) {
    next(error);
  }
};