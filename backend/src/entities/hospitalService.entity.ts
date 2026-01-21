import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  ManyToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Hospital } from './hospital.entity';
import { Internship } from './internship.entity';
import { Doctor } from './doctor.entity';

@Entity('hospital_services')
export class HospitalService {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToOne(() => Hospital, (hospital) => hospital.services, {
    onDelete: 'CASCADE',
    eager: true,
  })
  hospital: Hospital;

  @OneToMany(() => Internship, (internship) => internship.hospitalService)
  internships: Internship[];

  // Relation ManyToMany avec les médecins
  @ManyToMany(() => Doctor, doctor => doctor.services)
  doctors?: Doctor[];
}
