import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/data-source';
import { Internship } from '../entities/internship.entity';
import { HospitalService } from '../entities/hospitalService.entity';
import { InternshipApplication } from '../entities/internshipApplication.entity';
import { ApplicationStatus } from '../enums/applicationStatus.enum';
import { NotFoundError } from '../exceptions/AppError';
import logger from '../config/logger';
import { parseQueryParamAsNumber, parseQueryParamAsString } from '../utils/queryParser';

export class InternshipPublicController {
  /**
   * Get all available internships (public)
   * GET /api/internships
   */
  async getAvailableInternships(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const internshipRepository = AppDataSource.getRepository(Internship);
      
      const pageNum = parseQueryParamAsNumber(req.query.page as any, 1);
      const limitNum = parseQueryParamAsNumber(req.query.limit as any, 10);
      const service = parseQueryParamAsString(req.query.service as any, '');
      const hospital = parseQueryParamAsString(req.query.hospital as any, '');
      const search = parseQueryParamAsString(req.query.search as any, '');

      let query = internshipRepository
        .createQueryBuilder('internship')
        .leftJoinAndSelect('internship.hospital', 'hospital')
        .leftJoinAndSelect('internship.hospitalService', 'hospitalService')
        .leftJoinAndSelect('internship.applications', 'applications')
        .orderBy('internship.createdAt', 'DESC');

      // Filter by service
      if (service && service.trim() !== '') {
        query = query.andWhere('hospitalService.id = :serviceId', { serviceId: parseInt(service) });
      }

      // Filter by hospital
      if (hospital && hospital.trim() !== '') {
        query = query.andWhere('hospital.id = :hospitalId', { hospitalId: parseInt(hospital) });
      }

      // Search by title or description
      if (search && search.trim() !== '') {
        const searchTerm = `%${search.trim()}%`;
        query = query.andWhere(
          '(internship.title ILIKE :search OR internship.description ILIKE :search)',
          { search: searchTerm }
        );
      }

      const [data, total] = await query
        .skip((pageNum - 1) * limitNum)
        .take(limitNum)
        .getManyAndCount();

      // Add available slots info
      const internshipsWithSlots = data.map((internship) => {
        const acceptedCount = internship.applications?.filter(a => a.status === ApplicationStatus.ACCEPTED).length || 0;
        return {
          ...internship,
          availableSlots: (internship.slots || 0) - acceptedCount,
        };
      });

      const totalPages = Math.ceil(total / limitNum);

      logger.info(`Retrieved ${data.length} available internships`);
      res.status(200).json({
        message: 'Available internships retrieved successfully',
        data: internshipsWithSlots,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPreviousPage: pageNum > 1,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get internship details (public)
   * GET /api/internships/:internshipId
   */
  async getInternshipDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const internshipRepository = AppDataSource.getRepository(Internship);
      
      const internshipId = parseQueryParamAsNumber(req.params.internshipId as any);

      const internship = await internshipRepository
        .createQueryBuilder('internship')
        .leftJoinAndSelect('internship.hospital', 'hospital')
        .leftJoinAndSelect('internship.hospitalService', 'hospitalService')
        .leftJoinAndSelect('internship.applications', 'applications', 'applications.status = :status', {
          status: ApplicationStatus.ACCEPTED,
        })
        .where('internship.id = :id', { id: internshipId })
        .getOne();

      if (!internship) {
        throw new NotFoundError('Internship not found');
      }

      const result = {
        ...internship,
        availableSlots: (internship.slots || 0) - (internship.applications?.length || 0),
      };

      logger.info(`Retrieved internship details: ${internshipId}`);
      res.status(200).json({
        message: 'Internship details retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all hospital services (public)
   * GET /api/services
   */
  async getAllServices(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const hospitalServiceRepository = AppDataSource.getRepository(HospitalService);
      
      const pageNum = parseQueryParamAsNumber(req.query.page as any, 1);
      const limitNum = parseQueryParamAsNumber(req.query.limit as any, 20);
      const hospital = parseQueryParamAsString(req.query.hospital as any, '');

      let query = hospitalServiceRepository
        .createQueryBuilder('service')
        .leftJoinAndSelect('service.hospital', 'hospital')
        .orderBy('service.createdAt', 'DESC');

      if (hospital && hospital.trim() !== '') {
        query = query.andWhere('hospital.id = :hospitalId', { hospitalId: parseInt(hospital) });
      }

      const [data, total] = await query
        .skip((pageNum - 1) * limitNum)
        .take(limitNum)
        .getManyAndCount();

      const totalPages = Math.ceil(total / limitNum);

      logger.info(`Retrieved ${data.length} services`);
      res.status(200).json({
        message: 'Services retrieved successfully',
        data,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
      });
    } catch (error) {
      next(error);
    }
  }
}
