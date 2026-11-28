import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  imports: [CommonModule],
  selector: 'app-employees',
  styleUrl: './employees.component.css',
  templateUrl: './employees.component.html',
})
export class EmployeesComponent {

  employeesTableColumns: string[] = [
    "Name",
    "Position",
    "BirthDate",
    "Status",
    "Email",
    "Salary",
    "Department",
    "Manager"
  ];

  employees: Employee[] = [
    {
      id: 1, firstName: "Emp", lastName: "1", birthDate: new Date(2000, 0, 1), email: "Emp1@gmail.com", salary: 1000, startDate: new Date(),
      isActive: false, positionId: 3, positionName: "Manager", departmentId: 1, departmentName: "IT", userId: 1, phoneNumber:"+96254846",
      managerId: null, managerName: null
    },
      {
      id: 2, firstName: "Emp", lastName: "2", birthDate: new Date(1995, 1, 1), startDate: new Date(),
      email: 'Emp2@gmail.com', salary: 1500, isActive: true, phoneNumber: "+9625458852",
      positionId: 2, positionName: 'HR', departmentId: 2, departmentName: 'HR', userId: 2,
      managerId: null, managerName: null
    },
    {
      id: 3, firstName: "Emp", lastName: "3", birthDate: new Date(1998, 5, 2), startDate: new Date(),
      email: 'Emp3@gmail.com', salary: 1800, isActive: true, phoneNumber: "+9625458852",
      positionId: 1, positionName: 'Developer', departmentId: 1, departmentName: 'IT', userId: 3,
      managerId: null, managerName: null
    },
    {
      id: 4, firstName: "Emp", lastName: "4", birthDate: new Date(1995, 1, 2), startDate: new Date(),
      email: 'Emp4@gmail.com', salary: 1200, isActive: false, phoneNumber: "+9625458852",
      positionId: 1, positionName: 'Developer', departmentId: 1, departmentName: 'IT', userId: 4,
      managerId: 3, managerName: "Emp 3"
    },
    {
      id: 5, firstName: "Emp", lastName: "5", birthDate: new Date(2001, 11, 25), startDate: new Date(),
      email: 'Emp5@gmail.com', salary: 800, isActive: true, phoneNumber: "+9625458852",
      positionId: 2, positionName: 'HR', departmentId: 2, departmentName: 'HR', userId: 5,
      managerId: 2, managerName: "Emp 2"
    }
  ]
}


interface Employee{
  id: number;
  firstName: string;
  lastName: string;
  positionId: number;
  positionName: string;
  birthDate: Date;
  startDate: Date;
  endDate ?: Date;
  phoneNumber: string;

  managerId?: number | null;
  managerName?: string | null;
  
  departmentId?: number;
  departmentName?: string;
  salary?: number;
  email?: string;
  userId?: number;
  isActive: boolean;
}
