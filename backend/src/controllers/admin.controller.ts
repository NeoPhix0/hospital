import { Request, Response } from "express";
import * as AdminService from "../services/admin.service";
import * as AdminStatsController from "./admin.stats.controller";
import { UserRole } from "../enums/userRole.enum";
import { AuthRequest } from "../middlewares/authenticateToken";

export const createStudent = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        message: "Email, password, first name, and last name are required",
      });
    }

    const student = await AdminService.createStudentAccount({
      email,
      password,
      firstName,
      lastName,
    });

    return res.status(201).json({
      message: "Student account created successfully",
      student,
    });
  } catch (error: any) {
    console.error("Create student error:", error);
    if (error.message.includes("already in use")) {
      return res.status(409).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, firstName, lastName, hospitalId } = req.body;

    if (!email || !password || !firstName || !lastName || !hospitalId) {
      return res.status(400).json({
        message: "Email, password, first name, last name, and hospital ID are required",
      });
    }

    const doctor = await AdminService.createDoctorAccount({
      email,
      password,
      firstName,
      lastName,
      hospitalId,
    });

    return res.status(201).json({
      message: "Doctor account created successfully",
      doctor,
    });
  } catch (error: any) {
    console.error("Create doctor error:", error);
    if (error.message.includes("already in use")) {
      return res.status(409).json({ message: error.message });
    }
    if (error.message.includes("Hospital not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const assignDoctorToHospital = async (req: AuthRequest, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { hospitalId } = req.params;

    if (!doctorId || !hospitalId) {
      return res.status(400).json({
        message: "Doctor ID and Hospital ID are required",
      });
    }

    const doctor = await AdminService.assignDoctorToHospital(Number(doctorId), Number(hospitalId));

    return res.status(200).json({
      message: "Doctor assigned to hospital successfully",
      doctor,
    });
  } catch (error: any) {
    console.error("Assign doctor to hospital error:", error);
    if (error.message === "Doctor not found") {
      return res.status(404).json({ message: error.message });
    }
    if (error.message === "Hospital not found") {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createHospital = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, name, address, phone } = req.body;

    if (!email || !password || !name || !address) {
      return res.status(400).json({
        message: "Email, password, name, and address are required",
      });
    }

    const hospital = await AdminService.createHospitalAccount({
      email,
      password,
      name,
      address,
      phone,
    });

    return res.status(201).json({
      message: "Hospital account created successfully",
      hospital,
    });
  } catch (error: any) {
    console.error("Create hospital error:", error);
    if (error.message.includes("already in use")) {
      return res.status(409).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deactivateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await AdminService.deactivateUser(parseInt(userId));

    return res.status(200).json({
      message: "User deactivated successfully",
      user,
    });
  } catch (error: any) {
    console.error("Deactivate user error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const reactivateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await AdminService.reactivateUser(parseInt(userId));

    return res.status(200).json({
      message: "User reactivated successfully",
      user,
    });
  } catch (error: any) {
    console.error("Reactivate user error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateUserEmail = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    const { email } = req.body;

    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ message: "User ID is required" });
    }

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await AdminService.updateUserEmail(parseInt(userId), email);

    return res.status(200).json({
      message: "User email updated successfully",
      user,
    });
  } catch (error: any) {
    console.error("Update user email error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    if (error.message.includes("already in use")) {
      return res.status(409).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const resetUserPassword = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    const { newPassword } = req.body;

    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ message: "User ID is required" });
    }

    if (!newPassword) {
      return res.status(400).json({ message: "New password is required" });
    }

    const user = await AdminService.resetUserPassword(parseInt(userId), newPassword);

    return res.status(200).json({
      message: "User password reset successfully",
      user: { id: user.id, email: user.email },
    });
  } catch (error: any) {
    console.error("Reset user password error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.query;

    let users;
    if (role && Object.values(UserRole).includes(role as UserRole)) {
      users = await AdminService.getAllUsers(role as UserRole);
    } else {
      users = await AdminService.getAllUsers();
    }

    return res.status(200).json(users);
  } catch (error) {
    console.error("Get all users error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getUserById = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await AdminService.getUserById(parseInt(userId));

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error("Get user by ID error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const dashboard = await AdminService.getAdminDashboard();
    return res.status(200).json(dashboard);
  } catch (error) {
    console.error("Get admin dashboard error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const assignDoctorToServices = async (req: AuthRequest, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { serviceIds } = req.body;

    if (!doctorId || !Array.isArray(serviceIds) || serviceIds.length === 0) {
      return res.status(400).json({
        message: "Doctor ID and service IDs array are required",
      });
    }

    const doctor = await AdminService.assignDoctorToServices(Number(doctorId), serviceIds);

    return res.status(200).json({
      message: "Doctor assigned to services successfully",
      doctor,
    });
  } catch (error: any) {
    console.error("Assign doctor to services error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getDoctorServices = async (req: AuthRequest, res: Response) => {
  try {
    const { doctorId } = req.params;

    if (!doctorId || typeof doctorId !== 'string') {
      return res.status(400).json({ message: "Doctor ID is required" });
    }

    const services = await AdminService.getDoctorServices(parseInt(doctorId));

    return res.status(200).json(services);
  } catch (error: any) {
    console.error("Get doctor services error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const removeDoctorFromService = async (req: AuthRequest, res: Response) => {
  try {
    const { doctorId, serviceId } = req.params as { doctorId: string; serviceId: string };

    if (!doctorId || !serviceId) {
      return res.status(400).json({ message: "Doctor ID and Service ID are required" });
    }

    const doctor = await AdminService.removeDoctorFromService(parseInt(doctorId), parseInt(serviceId));

    return res.status(200).json({
      message: "Doctor removed from service successfully",
      doctor,
    });
  } catch (error: any) {
    console.error("Remove doctor from service error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getHospitalWithServices = async (req: AuthRequest, res: Response) => {
  try {
    const establishments = await AdminService.getHospitalWithServices();
    return res.status(200).json(establishments);
  } catch (error) {
    console.error("Get hospitals with services error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getMonthlyStats = async (req: AuthRequest, res: Response) => {
  try {
    const monthlyStats = await AdminService.getMonthlyStats();
    return res.status(200).json(monthlyStats);
  } catch (error) {
    console.error("Get monthly stats error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Re-export the global stats from admin.stats.controller
export const getGlobalStats = AdminStatsController.getGlobalStats;
