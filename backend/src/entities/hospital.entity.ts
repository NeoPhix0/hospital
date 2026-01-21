import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, OneToOne, JoinColumn } from 'typeorm';
import { Internship } from './internship.entity';
import { Doctor } from './doctor.entity';
import { User } from './user.entity';
import { HospitalService } from './hospitalService.entity';

@Entity('hospitals')
export class Hospital {
  @PrimaryGeneratedColumn()
  id?: number;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user!: User;

  @Column({ unique: true })
  name!: string;

  @Column()
  address!: string;

  @Column({ nullable: true })
  phone?: string;

  @CreateDateColumn()
  createdAt?: Date;

  @UpdateDateColumn()
  updatedAt?: Date;

  @OneToMany(() => Internship, internship => internship.hospital)
  internships?: Internship[];

  @OneToMany(() => HospitalService, service => service.hospital)
  services?: HospitalService[];

  @OneToMany(() => Doctor, doctor => doctor.hospital)
  doctors?: Doctor[];
}