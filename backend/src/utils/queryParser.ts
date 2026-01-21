import { ParsedQs } from 'qs';

/**
 * Safely parse a query parameter as a number
 */
export function parseQueryParamAsNumber(
  param: string | ParsedQs | (string | ParsedQs)[] | undefined,
  defaultValue: number = 1
): number {
  if (!param) return defaultValue;
  
  if (typeof param === 'string') {
    const parsed = parseInt(param, 10);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  
  if (Array.isArray(param)) {
    return parseQueryParamAsNumber(param[0], defaultValue);
  }
  
  return defaultValue;
}

/**
 * Safely parse a query parameter as a string
 */
export function parseQueryParamAsString(
  param: string | ParsedQs | (string | ParsedQs)[] | undefined,
  defaultValue: string = ''
): string {
  if (!param) return defaultValue;
  
  if (typeof param === 'string') {
    return param;
  }
  
  if (Array.isArray(param)) {
    return parseQueryParamAsString(param[0], defaultValue);
  }
  
  return defaultValue;
}
