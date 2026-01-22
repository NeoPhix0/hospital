import { AppDataSource } from "../config/data-source";
import { Internship } from "../entities/internship.entity";
import { InternshipApplication } from "../entities/internshipApplication.entity";
import { PaginationResult, getPaginationOptions, getSkipAndTake, calculatePagination } from "../utils/pagination";
import { FilterOptions, getFilterOptions, buildOrderBy } from "../utils/filters";

export const getInternshipsWithPagination = async (
  userId: number,
  query: any
): Promise<PaginationResult<Internship>> => {
  const internshipRepo = AppDataSource.getRepository(Internship);
  const paginationOpts = getPaginationOptions(query);
  const filterOpts = getFilterOptions(query);

  const { skip, take } = getSkipAndTake(paginationOpts.page, paginationOpts.limit);

  const where: any = { hospital: { user: { id: userId } } };

  // Filtrer par service si fourni
  if (filterOpts.service) {
    where.service = filterOpts.service;
  }

  const [internships, total] = await internshipRepo.findAndCount({
    where,
    relations: ['hospital', 'hospitalService'],
    skip,
    take,
    order: buildOrderBy(filterOpts, ['createdAt', 'title', 'slots']),
  });

  // Transformer les données pour inclure serviceName
  const transformedInternships = internships.map(internship => ({
    ...internship,
    serviceName: internship.hospitalService?.name || null
  }));

  return calculatePagination(transformedInternships, total, paginationOpts.page, paginationOpts.limit);
};

export const getApplicationsWithPagination = async (
  userId: number,
  query: any
): Promise<PaginationResult<InternshipApplication>> => {
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);
  const paginationOpts = getPaginationOptions(query);
  const filterOpts = getFilterOptions(query);

  const { skip, take } = getSkipAndTake(paginationOpts.page, paginationOpts.limit);

  const where: any = { internship: { hospital: { user: { id: userId } } } };

  // Filtrer par statut si fourni
  if (filterOpts.status) {
    where.status = filterOpts.status;
  }

  const [applications, total] = await applicationRepo.findAndCount({
    where,
    relations: ['student', 'student.user', 'internship'],
    skip,
    take,
    order: buildOrderBy(filterOpts, ['createdAt', 'status']),
  });

  return calculatePagination(applications, total, paginationOpts.page, paginationOpts.limit);
};

export const getStudentApplicationsWithPagination = async (
  userId: number,
  query: any
): Promise<PaginationResult<InternshipApplication>> => {
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);
  const paginationOpts = getPaginationOptions(query);
  const filterOpts = getFilterOptions(query);

  const { skip, take } = getSkipAndTake(paginationOpts.page, paginationOpts.limit);

  const where: any = { student: { user: { id: userId } } };

  // Filtrer par statut si fourni
  if (filterOpts.status) {
    where.status = filterOpts.status;
  }

  const [applications, total] = await applicationRepo.findAndCount({
    where,
    relations: ['internship', 'internship.hospital'],
    skip,
    take,
    order: buildOrderBy(filterOpts, ['createdAt', 'status']),
  });

  return calculatePagination(applications, total, paginationOpts.page, paginationOpts.limit);
};
