export interface FilterOptions {
  search?: string;
  status?: string;
  service?: string;
  role?: string;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}

export const getFilterOptions = (query: any): FilterOptions => {
  return {
    search: query.search || undefined,
    status: query.status || undefined,
    service: query.service || undefined,
    role: query.role || undefined,
    sortBy: query.sortBy || 'createdAt',
    order: (query.order?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC') as 'ASC' | 'DESC',
  };
};

export const buildWhereClause = (filters: FilterOptions, allowedFields: string[]) => {
  const where: any = {};

  if (filters.search && allowedFields.includes('search')) {
    where.search = filters.search;
  }
  if (filters.status && allowedFields.includes('status')) {
    where.status = filters.status;
  }
  if (filters.service && allowedFields.includes('service')) {
    where.service = filters.service;
  }
  if (filters.role && allowedFields.includes('role')) {
    where.role = filters.role;
  }

  return where;
};

export const buildOrderBy = (filters: FilterOptions, allowedSortFields: string[]) => {
  const sortField = allowedSortFields.includes(filters.sortBy || '') 
    ? filters.sortBy 
    : 'createdAt';

  return {
    [sortField || 'createdAt']: filters.order || 'DESC',
  };
};
