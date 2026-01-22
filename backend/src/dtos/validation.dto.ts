import { IsEmail, IsString, MinLength, MaxLength, IsOptional, IsInt, IsPositive, IsStrongPassword, Matches, Min, Max } from 'class-validator';

// Auth DTOs
export class LoginDTO {
  @IsEmail({}, { message: 'Invalid email format' })
  email!: string;

  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  password!: string;
}

// export class RegisterDTO extends LoginDTO {
//   @IsString({ message: 'First name must be a string' })
//   @MinLength(2, { message: 'First name must be at least 2 characters' })
//   @MaxLength(50, { message: 'First name cannot exceed 50 characters' })
//   firstName!: string;

//   @IsString({ message: 'Last name must be a string' })
//   @MinLength(2, { message: 'Last name must be at least 2 characters' })
//   @MaxLength(50, { message: 'Last name cannot exceed 50 characters' })
//   lastName!: string;
// }

// Student DTOs
export class CreateStudentDTO {
  @IsEmail({}, { message: 'Invalid email format' })
  email!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(100)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  password!: string;

  @IsString()
  @MinLength(2, { message: 'First name must be at least 2 characters' })
  @MaxLength(50, { message: 'First name cannot exceed 50 characters' })
  firstName!: string;

  @IsString()
  @MinLength(2, { message: 'Last name must be at least 2 characters' })
  @MaxLength(50, { message: 'Last name cannot exceed 50 characters' })
  lastName!: string;
}

export class UpdateStudentProfileDTO {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  lastName?: string;
}

// Hospital DTOs
export class CreateHospitalDTO {
  @IsEmail({}, { message: 'Invalid email format' })
  email!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(100)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  password!: string;

  @IsString()
  @MinLength(3, { message: 'Hospital name must be at least 3 characters' })
  @MaxLength(100)
  name!: string;

  @IsString()
  @MinLength(5, { message: 'Address must be at least 5 characters' })
  @MaxLength(255)
  address!: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/, {
    message: 'Invalid phone format',
  })
  phone?: string;
}

export class UpdateHospitalProfileDTO {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/, {
    message: 'Invalid phone format',
  })
  phone?: string;
}

// Internship DTOs
export class CreateInternshipDTO {
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  title!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  description!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(50)
  duration!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(50)
  service!: string;

  @IsInt()
  @IsPositive()
  slots!: number;
}

export class UpdateInternshipDTO {
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(100)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  duration?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  service?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  slots?: number;
}

// Doctor DTOs
export class CreateDoctorDTO {
  @IsEmail({}, { message: 'Invalid email format' })
  email!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(100)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  password!: string;

  @IsString()
  @MinLength(2, { message: 'First name must be at least 2 characters' })
  @MaxLength(50, { message: 'First name cannot exceed 50 characters' })
  firstName!: string;

  @IsString()
  @MinLength(2, { message: 'Last name must be at least 2 characters' })
  @MaxLength(50, { message: 'Last name cannot exceed 50 characters' })
  lastName!: string;

  @IsInt()
  @IsPositive({ message: 'Hospital ID must be a positive number' })
  hospitalId!: number;
}

export class UpdateDoctorProfileDTO {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  lastName?: string;
}

// Evaluation DTOs
export class CreateEvaluationDTO {
  @IsInt()
  @IsPositive()
  studentId!: number;

  @IsInt()
  @Min(0)
  @Max(100)
  score!: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  comments?: string;
}

export class UpdateEvaluationDTO {
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  score?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  comments?: string;
}

// Admin DTOs
export class UpdateUserEmailDTO {
  @IsEmail()
  email!: string;
}

export class ResetPasswordDTO {
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  newPassword!: string;
}
// Hospital Service DTOs
export class CreateServiceDTO {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}

export class UpdateServiceDTO {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}