import { AppDataSource } from "../config/data-source";
import { Student } from "../entities/student.entity";
import { saveDocument, deleteDocument } from "./file.service";

export const uploadDocuments = async (userId: number, files: Express.Multer.File[]) => {
  if (!files || files.length === 0) {
    throw new Error("No files provided");
  }

  const studentRepo = AppDataSource.getRepository(Student);
  const student = await studentRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  try {
    // Sauvegarder les chemins des fichiers
    const documentPaths = files.map(file => saveDocument(file));

    // Ajouter aux documents existants
    if (!student.piecesJustificatives) {
      student.piecesJustificatives = [];
    }

    student.piecesJustificatives = [...student.piecesJustificatives, ...documentPaths];

    return studentRepo.save(student);
  } catch (error) {
    // Supprimer les fichiers en cas d'erreur
    files.forEach(file => {
      deleteDocument(`/uploads/${file.filename}`);
    });
    throw error;
  }
};

export const uploadSingleDocument = async (userId: number, file: Express.Multer.File) => {
  if (!file) {
    throw new Error("No file provided");
  }

  const studentRepo = AppDataSource.getRepository(Student);
  const student = await studentRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  try {
    const documentPath = saveDocument(file);

    if (!student.piecesJustificatives) {
      student.piecesJustificatives = [];
    }

    student.piecesJustificatives.push(documentPath);

    return studentRepo.save(student);
  } catch (error) {
    deleteDocument(`/uploads/${file.filename}`);
    throw error;
  }
};

export const deleteDocument_Service = async (userId: number, documentPath: string) => {
  const studentRepo = AppDataSource.getRepository(Student);
  const student = await studentRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  if (!student.piecesJustificatives?.includes(documentPath)) {
    throw new Error("Document not found");
  }

  // Supprimer le fichier physique
  deleteDocument(documentPath);

  // Retirer du tableau
  student.piecesJustificatives = student.piecesJustificatives.filter(doc => doc !== documentPath);

  return studentRepo.save(student);
};

export const getStudentDocuments = async (userId: number) => {
  const studentRepo = AppDataSource.getRepository(Student);
  const student = await studentRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  return student.piecesJustificatives || [];
};
