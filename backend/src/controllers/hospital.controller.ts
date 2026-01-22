import { Request, Response } from "express";
import * as HospitalService from "../services/hospital.service";
import * as PaginationService from "../services/pagination.service";
import { AuthRequest } from "../middlewares/authenticateToken";
import { AppDataSource } from "../config/data-source";
import { Hospital } from "../entities/hospital.entity";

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

    // Utiliser le service de pagination hospitalier avec userId
    const { getHospitalApplicationsWithPagination } = await import('../services/hospitalPagination.service');
    
    const result = await getHospitalApplicationsWithPagination(req.user.userId, req.query);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get applications error:", error);
    return res.status(500).json({ message: error instanceof Error ? error.message : "Internal server error" });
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

export const acceptApplication = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    // Récupérer l'hôpital de l'utilisateur
    const hospitalRepo = AppDataSource.getRepository(Hospital);
    const hospital = await hospitalRepo.findOne({
      where: { user: { id: req.user.userId } },
    });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    const { applicationId } = req.params;
    
    // Appeler le service hospitalier pour accepter
    const { acceptHospitalApplication } = await import('../services/hospitalApplication.service');
    
    await acceptHospitalApplication(hospital.id!, Number(applicationId));
    
    return res.status(200).json({ message: 'Application accepted successfully' });
  } catch (error) {
    console.error("Accept application error:", error);
    return res.status(500).json({ message: error instanceof Error ? error.message : "Internal server error" });
  }
};

export const rejectApplication = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    // Récupérer l'hôpital de l'utilisateur
    const hospitalRepo = AppDataSource.getRepository(Hospital);
    const hospital = await hospitalRepo.findOne({
      where: { user: { id: req.user.userId } },
    });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    const { applicationId } = req.params;
    
    // Appeler le service hospitalier pour rejeter
    const { rejectHospitalApplication } = await import('../services/hospitalApplication.service');
    
    await rejectHospitalApplication(hospital.id!, Number(applicationId));
    
    return res.status(200).json({ message: 'Application rejected successfully' });
  } catch (error) {
    console.error("Reject application error:", error);
    return res.status(500).json({ message: error instanceof Error ? error.message : "Internal server error" });
  }
};

export const deleteHospitalService = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    // Récupérer l'hôpital de l'utilisateur
    const hospitalRepo = AppDataSource.getRepository(Hospital);
    const hospital = await hospitalRepo.findOne({
      where: { user: { id: req.user.userId } },
    });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    // Appeler directement le service
    const { HospitalServiceService } = await import('../services/hospitalService.service');
    const hospitalServiceService = new HospitalServiceService();
    
    const { serviceId } = req.params;
    await hospitalServiceService.deleteService(Number(serviceId), hospital.id!);
    
    return res.status(200).json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error("Delete hospital service error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createHospitalService = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    // Récupérer l'hôpital de l'utilisateur
    const hospitalRepo = AppDataSource.getRepository(Hospital);
    const hospital = await hospitalRepo.findOne({
      where: { user: { id: req.user.userId } },
    });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    // Appeler directement le service
    const { HospitalServiceService } = await import('../services/hospitalService.service');
    const hospitalServiceService = new HospitalServiceService();
    
    const { name, description } = req.body;
    const service = await hospitalServiceService.createService(hospital.id!, name, description);
    
    return res.status(201).json({
      message: 'Service created successfully',
      data: service,
    });
  } catch (error) {
    console.error("Create hospital service error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getHospitalServices = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    // Récupérer l'hôpital de l'utilisateur
    const hospitalRepo = AppDataSource.getRepository(Hospital);
    const hospital = await hospitalRepo.findOne({
      where: { user: { id: req.user.userId } },
    });

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    // Appeler directement le service
    const { HospitalServiceService } = await import('../services/hospitalService.service');
    const hospitalServiceService = new HospitalServiceService();
    
    const result = await hospitalServiceService.getServicesByHospital(hospital.id!, 1, 50);
    
    return res.status(200).json(result);
  } catch (error) {
    console.error("Get hospital services error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
