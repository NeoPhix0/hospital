import { Request, Response } from "express";
import * as HospitalService from "../services/hospital.service";
import * as PaginationService from "../services/pagination.service";
import { AuthRequest } from "../middlewares/authenticateToken";

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const hospital = await HospitalService.getHospitalProfile(req.user.userId);

    if (!hospital) {
      return res.status(404).json({ message: "Hospital profile not found" });
    }

    return res.status(200).json(hospital);
  } catch (error) {
    console.error("Get hospital profile error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { name, address, phone } = req.body;

    const updatedHospital = await HospitalService.updateHospitalProfile(req.user.userId, {
      name,
      address,
      phone,
    });

    return res.status(200).json({
      message: "Hospital profile updated successfully",
      hospital: updatedHospital,
    });
  } catch (error) {
    console.error("Update hospital profile error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createInternshipAnnouncement = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { title, description, duration, service, slots } = req.body;

    if (!title || !description || !duration || !service || !slots) {
      return res.status(400).json({
        message: "Title, description, duration, service, and slots are required",
      });
    }

    const internship = await HospitalService.createInternshipAnnouncement(req.user.userId, {
      title,
      description,
      duration,
      service,
      slots,
    });

    return res.status(201).json({
      message: "Internship announcement created successfully",
      internship,
    });
  } catch (error) {
    console.error("Create internship announcement error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateInternshipAnnouncement = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { internshipId } = req.params;
    const { title, description, duration, service, slots } = req.body;

    if (!internshipId || typeof internshipId !== 'string') {
      return res.status(400).json({ message: "Internship ID is required" });
    }

    const internship = await HospitalService.updateInternshipAnnouncement(
      req.user.userId,
      parseInt(internshipId),
      { title, description, duration, service, slots }
    );

    return res.status(200).json({
      message: "Internship announcement updated successfully",
      internship,
    });
  } catch (error: any) {
    console.error("Update internship announcement error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getInternshipAnnouncements = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const result = await PaginationService.getInternshipsWithPagination(
      req.user.userId,
      req.query
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get internship announcements error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getApplications = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const result = await PaginationService.getApplicationsWithPagination(
      req.user.userId,
      req.query
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get applications error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getDashboard = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const dashboard = await HospitalService.getHospitalDashboard(req.user.userId);

    return res.status(200).json(dashboard);
  } catch (error) {
    console.error("Get hospital dashboard error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
