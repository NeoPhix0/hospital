import { Request, Response, NextFunction } from 'express';
import { HospitalServiceService } from '../services/hospitalService.service';
import logger from '../config/logger';
import { parseQueryParamAsNumber } from '../utils/queryParser';

const hospitalServiceService = new HospitalServiceService();

export class HospitalServiceController {
  /**
   * Create a new service for hospital
   * POST /api/hospital/services
   */
  async createService(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const hospitalId = parseQueryParamAsNumber(req.params.hospitalId as any);
      const { name, description } = req.body;

      const service = await hospitalServiceService.createService(hospitalId, name, description);

      logger.info(`Service created: ${service.id} for hospital: ${hospitalId}`);
      res.status(201).json({
        message: 'Service created successfully',
        data: service,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all services for a hospital
   * GET /api/hospital/:hospitalId/services
   */
  async getServicesByHospital(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const hospitalId = parseQueryParamAsNumber(req.params.hospitalId as any);
      const pageNum = parseQueryParamAsNumber(req.query.page as any, 1);
      const limitNum = parseQueryParamAsNumber(req.query.limit as any, 10);

      const result = await hospitalServiceService.getServicesByHospital(hospitalId, pageNum, limitNum);

      logger.info(`Retrieved ${result.data.length} services for hospital: ${hospitalId}`);
      res.status(200).json({
        message: 'Services retrieved successfully',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all services (admin only)
   * GET /api/services
   */
  async getAllServices(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pageNum = parseQueryParamAsNumber(req.query.page as any, 1);
      const limitNum = parseQueryParamAsNumber(req.query.limit as any, 20);

      const result = await hospitalServiceService.getAllServices(pageNum, limitNum);

      logger.info(`Retrieved ${result.data.length} services (admin)`);
      res.status(200).json({
        message: 'All services retrieved successfully',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get service details
   * GET /api/hospital/services/:serviceId
   */
  async getServiceById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const serviceId = parseQueryParamAsNumber(req.params.serviceId as any);

      const service = await hospitalServiceService.getServiceById(serviceId);

      logger.info(`Retrieved service: ${serviceId}`);
      res.status(200).json({
        message: 'Service retrieved successfully',
        data: service,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a service
   * PUT /api/hospital/:hospitalId/services/:serviceId
   */
  async updateService(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const hospitalId = parseQueryParamAsNumber(req.params.hospitalId as any);
      const serviceId = parseQueryParamAsNumber(req.params.serviceId as any);
      const { name, description } = req.body;

      const updatedService = await hospitalServiceService.updateService(serviceId, hospitalId, name, description);

      logger.info(`Service updated: ${serviceId}`);
      res.status(200).json({
        message: 'Service updated successfully',
        data: updatedService,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a service
   * DELETE /api/hospital/:hospitalId/services/:serviceId
   */
  async deleteService(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const hospitalId = parseQueryParamAsNumber(req.params.hospitalId as any);
      const serviceId = parseQueryParamAsNumber(req.params.serviceId as any);

      await hospitalServiceService.deleteService(serviceId, hospitalId);

      logger.info(`Service deleted: ${serviceId}`);
      res.status(200).json({
        message: 'Service deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
