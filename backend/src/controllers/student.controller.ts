import { Request, Response } from "express";
import * as StudentService from "../services/student.service";
import * as DocumentService from "../services/document.service";
import * as PaginationService from "../services/pagination.service";
import { AuthRequest } from "../middlewares/authenticateToken";

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const student = await StudentService.getStudentProfile(req.user.userId);

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    return res.status(200).json(student);
  } catch (error) {
    console.error("Get profile error:", error);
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

    const updatedStudent = await StudentService.updateStudentProfile(req.user.userId, {
      firstName,
      lastName,
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      student: updatedStudent,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const uploadDocuments = async (req: AuthRequest, res: Response) => {
  try {
    console.log("=== UPLOAD DOCUMENTS START ===");
    console.log("User ID:", req.user?.userId);
    
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const files = (req as any).files as Express.Multer.File[];
    console.log("Files received:", files?.length || 0);

    if (!files || files.length === 0) {
      return res.status(400).json({ message: "No files provided" });
    }

    console.log("File details:", files.map(f => ({ 
      originalname: f.originalname, 
      mimetype: f.mimetype, 
      size: f.size,
      filename: f.filename 
    })));

    const updatedStudent = await DocumentService.uploadDocuments(req.user.userId, files);

    return res.status(201).json({
      message: "Documents uploaded successfully",
      documents: updatedStudent.piecesJustificatives,
    });
  } catch (error: any) {
    console.error("=== UPLOAD DOCUMENTS ERROR ===");
    console.error("Error type:", typeof error);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    
    if (error.message && error.message.includes("Invalid file type")) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const uploadSingleDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const file = (req as any).file as Express.Multer.File;

    if (!file) {
      return res.status(400).json({ message: "No file provided" });
    }

    const updatedStudent = await DocumentService.uploadSingleDocument(req.user.userId, file);

    return res.status(201).json({
      message: "Document uploaded successfully",
      document: file.originalname,
      documents: updatedStudent.piecesJustificatives,
    });
  } catch (error: any) {
    console.error("Upload document error:", error);
    if (error.message.includes("Invalid file type")) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getDocuments = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const documents = await DocumentService.getStudentDocuments(req.user.userId);

    return res.status(200).json({
      documents,
      count: documents.length,
    });
  } catch (error) {
    console.error("Get documents error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { documentPath } = req.params;

    if (!documentPath || typeof documentPath !== 'string') {
      return res.status(400).json({ message: "Document path is required" });
    }

    const decodedPath = decodeURIComponent(documentPath);

    const updatedStudent = await DocumentService.deleteDocument_Service(req.user.userId, decodedPath);

    return res.status(200).json({
      message: "Document deleted successfully",
      documents: updatedStudent.piecesJustificatives,
    });
  } catch (error: any) {
    console.error("Delete document error:", error);
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const addPiecesJustificatives = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { files } = req.body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ message: "Files array is required" });
    }

    const updatedStudent = await StudentService.addPiecesJustificatives(req.user.userId, files);

    return res.status(200).json({
      message: "Documents added successfully",
      student: updatedStudent,
    });
  } catch (error) {
    console.error("Add documents error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getApplications = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const result = await PaginationService.getStudentApplicationsWithPagination(
      req.user.userId,
      req.query
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get applications error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getEvaluations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const evaluations = await StudentService.getStudentEvaluations(req.user.userId);

    return res.status(200).json(evaluations);
  } catch (error) {
    console.error("Get evaluations error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const applyToInternship = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const { internshipId } = req.body;

    if (!internshipId) {
      return res.status(400).json({ message: "Internship ID is required" });
    }

    const application = await StudentService.applyToInternship(req.user.userId, internshipId);

    return res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error: any) {
    console.error("Apply to internship error:", error);
    if (error.message.includes("already applied")) {
      return res.status(409).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
};
