import { AppDataSource } from '../config/data-source';
import { HospitalService as Service } from '../entities/hospitalService.entity';
import { Hospital } from '../entities/hospital.entity';
import { NotFoundError, BadRequestError } from '../exceptions/AppError';

export class HospitalServiceService {
  /**
   * Create a new hospital service
   */
  async createService(hospitalId: number, name: string, description?: string): Promise<Service> {
    const serviceRepository = AppDataSource.getRepository(Service);
    const hospitalRepository = AppDataSource.getRepository(Hospital);
    
    if (!name || name.trim() === '') {
      throw new BadRequestError('Service name is required');
    }

    const hospital = await hospitalRepository.findOne({ where: { id: hospitalId } });
    if (!hospital) {
      throw new NotFoundError('Hospital not found');
    }

    // Check if service already exists for this hospital
    const existingService = await serviceRepository.findOne({
      where: { name, hospital: { id: hospitalId } },
    });

    if (existingService) {
      throw new BadRequestError(`Service "${name}" already exists for this hospital`);
    }

    const service = serviceRepository.create({
      name: name.trim(),
      description: description?.trim(),
      hospital,
    });

    return await serviceRepository.save(service);
  }

  /**
   * Get all services for a hospital
   */
  async getServicesByHospital(
    hospitalId: number,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Service[]; total: number; page: number; limit: number; totalPages: number; hasNextPage: boolean; hasPreviousPage: boolean }> {
    const serviceRepository = AppDataSource.getRepository(Service);
    const hospitalRepository = AppDataSource.getRepository(Hospital);
    
    const hospital = await hospitalRepository.findOne({ where: { id: hospitalId } });
    if (!hospital) {
      throw new NotFoundError('Hospital not found');
    }

    const [data, total] = await serviceRepository.findAndCount({
      where: { hospital: { id: hospitalId } },
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'DESC' },
    });

    const totalPages = Math.ceil(total / limit);
    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };
  }

  /**
   * Get a single service by ID
   */
  async getServiceById(serviceId: number): Promise<Service> {
    const serviceRepository = AppDataSource.getRepository(Service);
    
    const service = await serviceRepository.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundError('Service not found');
    }
    return service;
  }

  /**
   * Update a service
   */
  async updateService(
    serviceId: number,
    hospitalId: number,
    name?: string,
    description?: string
  ): Promise<Service> {
    const serviceRepository = AppDataSource.getRepository(Service);
    
    const service = await serviceRepository.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundError('Service not found');
    }

    // Verify that the service belongs to the hospital
    if (service.hospital?.id !== hospitalId) {
      throw new BadRequestError('Service does not belong to this hospital');
    }

    if (name && name.trim() !== '') {
      // Check for duplicate name in same hospital
      const existingService = await serviceRepository.findOne({
        where: { name: name.trim(), hospital: { id: hospitalId } },
      });

      if (existingService && existingService.id !== serviceId) {
        throw new BadRequestError(`Service "${name}" already exists for this hospital`);
      }

      service.name = name.trim();
    }

    if (description !== undefined) {
      service.description = (description?.trim() || null) as any;
    }

    return await serviceRepository.save(service);
  }

  /**
   * Delete a service
   */
  async deleteService(serviceId: number, hospitalId: number): Promise<void> {
    const serviceRepository = AppDataSource.getRepository(Service);
    
    const service = await serviceRepository.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundError('Service not found');
    }

    // Verify that the service belongs to the hospital
    if (service.hospital?.id !== hospitalId) {
      throw new BadRequestError('Service does not belong to this hospital');
    }

    await serviceRepository.remove(service);
  }

  /**
   * Get all services (for admin or public listing)
   */
  async getAllServices(page: number = 1, limit: number = 20): Promise<{ data: Service[]; total: number; page: number; limit: number; totalPages: number }> {
    const serviceRepository = AppDataSource.getRepository(Service);
    
    const [data, total] = await serviceRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'DESC' },
      relations: ['hospital'],
    });

    const totalPages = Math.ceil(total / limit);
    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  }
}
