import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Student } from "../entities/student.entity";
import { AuthRequest } from "../middlewares/authenticateToken";

export const simpleUpload = async (req: AuthRequest, res: Response) => {
  try {
    console.log("=== SIMPLE UPLOAD START ===");
    
    if (!req.user?.userId) {
      return res.status(400).json({ message: "User ID not found in token" });
    }

    const studentRepo = AppDataSource.getRepository(Student);
    const student = await studentRepo.findOne({
      where: { user: { id: req.user.userId } },
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Simuler l'ajout d'un document
    const testDoc = `/uploads/test-${Date.now()}.pdf`;
    
    if (!student.piecesJustificatives) {
      student.piecesJustificatives = [];
    }

    student.piecesJustificatives.push(testDoc);
    
    await studentRepo.save(student);

    return res.status(200).json({
      message: "Simple upload successful",
      document: testDoc,
      totalDocuments: student.piecesJustificatives.length
    });

  } catch (error: any) {
    console.error("Simple upload error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
