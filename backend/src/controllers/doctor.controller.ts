import { Request, Response } from "express";
import * as DoctorService from "../services/doctor.service";
import { AuthRequest } from "../middlewares/authenticateToken";

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const doctor = await DoctorService.getDoctorProfile(req.user.userId);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    return res.status(200).json(doctor);
  } catch (error) {
    console.error("Get doctor profile error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { firstName, lastName } = req.body;

    if (!firstName || !lastName) {
      return res.status(400).json({ message: "First name and last name are required" });
    }

    const updatedDoctor = await DoctorService.updateDoctorProfile(req.user.userId, {
      firstName,
      lastName,
    });

    return res.status(200).json({
      message: "Doctor profile updated successfully",
      doctor: updatedDoctor,
    });
  } catch (error) {
    console.error("Update doctor profile error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getApplications = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const applications = await DoctorService.getApplicationsForDoctor(req.user.userId);

    return res.status(200).json(applications);
  } catch (error) {
    console.error("Get applications error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const acceptApplication = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { applicationId } = req.params;

    if (!applicationId || typeof applicationId !== 'string') {
      return res.status(400).json({ message: "Application ID is required" });
    }

    const application = await DoctorService.acceptApplication(req.user.userId, parseInt(applicationId));

    return res.status(200).json({
      message: "Application accepted successfully",
      application,
    });
  } catch (error: any) {
    console.error("Accept application error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const rejectApplication = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { applicationId } = req.params;

    if (!applicationId || typeof applicationId !== 'string') {
      return res.status(400).json({ message: "Application ID is required" });
    }

    const application = await DoctorService.rejectApplication(req.user.userId, parseInt(applicationId));

    return res.status(200).json({
      message: "Application rejected successfully",
      application,
    });
  } catch (error: any) {
    console.error("Reject application error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createEvaluation = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { studentId, score, comments } = req.body;

    if (!studentId || score === undefined) {
      return res.status(400).json({ message: "Student ID and score are required" });
    }

    const evaluation = await DoctorService.createEvaluation(req.user.userId, {
      studentId,
      score,
      comments,
    });

    return res.status(201).json({
      message: "Evaluation created successfully",
      evaluation,
    });
  } catch (error: any) {
    console.error("Create evaluation error:", error);
    if (error.message.includes("Score")) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateEvaluation = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { evaluationId } = req.params;
    const { score, comments } = req.body;

    if (!evaluationId || typeof evaluationId !== 'string') {
      return res.status(400).json({ message: "Evaluation ID is required" });
    }

    const evaluation = await DoctorService.updateEvaluation(req.user.userId, parseInt(evaluationId), {
      score,
      comments,
    });

    return res.status(200).json({
      message: "Evaluation updated successfully",
      evaluation,
    });
  } catch (error: any) {
    console.error("Update evaluation error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    if (error.message.includes("Score")) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getEvaluations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const evaluations = await DoctorService.getDoctorEvaluations(req.user.userId);

    return res.status(200).json(evaluations);
  } catch (error) {
    console.error("Get evaluations error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getDashboard = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const dashboard = await DoctorService.getDoctorDashboard(req.user.userId);

    return res.status(200).json(dashboard);
  } catch (error) {
    console.error("Get doctor dashboard error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
