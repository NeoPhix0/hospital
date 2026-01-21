import fs from 'fs';
import path from 'path';

const uploadsDir = path.join(__dirname, '../../uploads');

export const saveDocument = (file: Express.Multer.File): string => {
  if (!file) {
    throw new Error('No file provided');
  }

  // Retourner le chemin relatif du fichier
  return `/uploads/${file.filename}`;
};

export const deleteDocument = (filePath: string): boolean => {
  try {
    const fullPath = path.join(__dirname, '../..', filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

export const getDocumentPath = (filename: string): string => {
  return `/uploads/${filename}`;
};

export const validateDocumentExists = (filePath: string): boolean => {
  try {
    const fullPath = path.join(__dirname, '../..', filePath);
    return fs.existsSync(fullPath);
  } catch (error) {
    return false;
  }
};
