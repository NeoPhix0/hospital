import { Request, Response, NextFunction } from 'express';
import { ExportService } from '../services/export.service';
import logger from '../config/logger';
import { parseQueryParamAsNumber } from '../utils/queryParser';

const exportService = new ExportService();

export class ExportController {
  /**
   * Export student profile as PDF
   * GET /api/export/student/profile/pdf
   */
  async exportStudentProfilePDF(req: any, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user.userId;

      await exportService.exportStudentProfilePDF(studentId, res);
      logger.info(`Student profile PDF exported: ${studentId}`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export student applications as PDF
   * GET /api/export/student/applications/pdf
   */
  async exportApplicationsPDF(req: any, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user.userId;

      await exportService.exportApplicationsPDF(studentId, res);
      logger.info(`Applications PDF exported for student: ${studentId}`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export evaluations as PDF
   * GET /api/export/student/evaluations/pdf
   */
  async exportEvaluationsPDF(req: any, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = req.user.userId;

      await exportService.exportEvaluationsPDF(studentId, res);
      logger.info(`Evaluations PDF exported for student: ${studentId}`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export all students as Excel (admin only)
   * GET /api/export/students/excel
   */
  async exportStudentsExcel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const limitNum = parseQueryParamAsNumber(req.query.limit as any, 1000);

      await exportService.exportStudentsExcel(res, limitNum);
      logger.info(`Students Excel exported (limit: ${limitNum})`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export applications as Excel (admin or hospital)
   * GET /api/export/applications/excel?hospitalId=X
   */
  async exportApplicationsExcel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const hospitalIdNum = parseQueryParamAsNumber(req.query.hospitalId as any, 0) || undefined;

      await exportService.exportApplicationsExcel(hospitalIdNum, res);
      logger.info(`Applications Excel exported${hospitalIdNum ? ` for hospital: ${hospitalIdNum}` : ''}`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export all hospitals as Excel (admin only)
   * GET /api/export/hospitals/excel
   */
  async exportHospitalsExcel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await exportService.exportHospitalsExcel(res);
      logger.info('Hospitals Excel exported');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export all doctors as Excel (admin only)
   * GET /api/export/doctors/excel
   */
  async exportDoctorsExcel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await exportService.exportDoctorsExcel(res);
      logger.info('Doctors Excel exported');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export global statistics as PDF (admin only)
   * GET /api/export/global-stats/pdf
   */
  async exportGlobalStatsPDF(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await exportService.exportGlobalStatsPDF(res);
      logger.info('Global stats PDF exported');
    } catch (error) {
      next(error);
    }
  }
}
