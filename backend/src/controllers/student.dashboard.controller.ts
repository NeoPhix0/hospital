import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/data-source';
import { Student } from '../entities/student.entity';
import { InternshipApplication } from '../entities/internshipApplication.entity';
import { Evaluation } from '../entities/evaluation.entity';
import { ApplicationStatus } from '../enums/applicationStatus.enum';
import { NotFoundError } from '../exceptions/AppError';
import logger from '../config/logger';

export class StudentDashboardController {
  /**
   * Get student dashboard
   * GET /api/student/dashboard
   */
  async getDashboard(req: any, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentRepository = AppDataSource.getRepository(Student);
      const applicationRepository = AppDataSource.getRepository(InternshipApplication);
      const evaluationRepository = AppDataSource.getRepository(Evaluation);
      
      const userId = req.user.userId;

      const student = await studentRepository.findOne({
        relations: ['user'],
        where: { user: { id: userId } },
      });

      if (!student) {
        throw new NotFoundError('Student profile not found');
      }

      // Get applications with status counts
      const applications = await applicationRepository.find({
        relations: ['internship', 'internship.hospital'],
        where: { student: { id: student.id } },
      });

      const pendingCount = applications.filter(a => a.status === ApplicationStatus.PENDING).length;
      const acceptedCount = applications.filter(a => a.status === ApplicationStatus.ACCEPTED).length;
      const rejectedCount = applications.filter(a => a.status === ApplicationStatus.REJECTED).length;

      // Get recent applications (latest 5)
      const recentApplications = applications
        .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
        .slice(0, 5)
        .map(app => ({
          id: app.id,
          internshipTitle: app.internship?.title,
          hospital: app.internship?.hospital?.name,
          status: app.status,
          createdAt: app.createdAt,
        }));

      // Get evaluations
      const evaluations = await evaluationRepository.find({
        relations: ['doctor'],
        where: { student: { id: student.id } },
        order: { createdAt: 'DESC' },
        take: 5,
      });

      const recentEvaluations = evaluations.map(evaluation => ({
        id: evaluation.id,
        doctor: evaluation.doctor?.firstName ? `${evaluation.doctor.firstName} ${evaluation.doctor.lastName || ''}` : 'Unknown',
        score: evaluation.score,
        comments: evaluation.comments,
        createdAt: evaluation.createdAt,
      }));

      const dashboard = {
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.user?.email,
        },
        applicationStats: {
          pending: pendingCount,
          accepted: acceptedCount,
          rejected: rejectedCount,
          total: applications.length,
        },
        recentApplications,
        evaluationsReceived: {
          count: evaluations.length,
          recent: recentEvaluations,
          averageScore: evaluations.length > 0
            ? (evaluations.reduce((sum, e) => sum + e.score, 0) / evaluations.length).toFixed(2)
            : 0,
        },
      };

      logger.info(`Dashboard retrieved for student: ${student.id}`);
      res.status(200).json({
        message: 'Dashboard retrieved successfully',
        data: dashboard,
      });
    } catch (error) {
      next(error);
    }
  }
}
