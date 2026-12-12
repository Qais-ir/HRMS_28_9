import { ChangeDetectorRef, Component, ElementRef, ViewChild, } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NgxPaginationModule } from 'ngx-pagination';
import { ConfirmationDialogComponent } from '../../shared-components/confirmation-dialog/confirmation-dialog.component';
import { Employee } from '../../interfaces/employee.interface';
import { EmployeesService } from '../../services/employees.service';
import { List } from '../../interfaces/list.interface';
import { DepartmentsService } from '../../services/departments.service';
import { LookupsService } from '../../services/lookups.service';
import { LookupMajorCodes } from '../../enums/lookup.enums';
@Component({
  imports: [CommonModule, ReactiveFormsModule, NgxPaginationModule, ConfirmationDialogComponent],
  providers: [DatePipe],
  selector: 'app-employees',
  styleUrl: './employees.component.css',
  templateUrl: './employees.component.html',
})
export class EmployeesComponent {

  constructor(private _datePipe: DatePipe,
    private _employeesService: EmployeesService,
    private _departmentsService: DepartmentsService,
    private _lookupsService: LookupsService,
    private _cdr: ChangeDetectorRef
  ) {

  }

  ngOnInit(){
    this.loadPositionsList();
    this.loadEmployees();
    this.checkRole();
  }

  // ngOnDestroy(){
  //   debugger;
  // }
  // document.getElementById('closeBtn') | JS
  @ViewChild('closeBtn') closeBtn: ElementRef | undefined;

  showConfirmDialog: boolean = false;
  employeeIdToBeDeleted: number | null = null;

  deleteDialogTitle: string = "Employee Delete Confirmation";
  deleteDialogBody: string = "Are you sure you want to delete this employee?";

  paginationConfig = { itemsPerPage: 5, currentPage: 1 };

  actionButtonsDisabled: boolean = false;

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

  employees: Employee[] = [];


  employeeForm: FormGroup = new FormGroup({
    id: new FormControl(null),
    firstName: new FormControl(null, [Validators.required]),
    lastName: new FormControl(null, [Validators.required]),
    birthDate: new FormControl(null, [Validators.required]),
    email: new FormControl(null, [Validators.required, Validators.email]),
    salary: new FormControl(null),
    phoneNumber: new FormControl(null, [Validators.required]),
    startDate: new FormControl(null, [Validators.required]),
    endDate: new FormControl(null),
    departmentId: new FormControl(null),
    positionId: new FormControl(null),
    managerId: new FormControl(null),
    isActive: new FormControl(false, [Validators.required]),
  });

  searchEmployeeForm: FormGroup = new FormGroup({
    name: new FormControl(null),
    positionId: new FormControl(null),
    isActive: new FormControl(null),
  })


  departments: List[] = [];

  positions: List[] = [];

  managers: List[] = [];

  employeeStatus = [
    {value: null, name: "Select Status"},
    {value: true, name: "Active"},
    {value: false, name: "Inactive"}
  ]

  checkRole(){
    let role = localStorage.getItem('role');

    if(role?.toUpperCase() !== 'ADMIN' && role?.toUpperCase() !== 'HR'){
      this.actionButtonsDisabled = true;
    }
  }

  loadSaveDialog(empId?: number) {
    this.resetForm();
    this.loadManagersList(empId);
    this.loadDepartmentsList();
    this.loadPositionsList();
  }

  loadPositionsList() {
    this.positions = [
      { id: null, name: "Select Position" }
    ];

    this._lookupsService.byMajorCode(LookupMajorCodes.EmployeePositions).subscribe({
      next: (res: any) => {
        if (res?.length > 0) {
          res.forEach((x: any) => {
            let position: List = { id: x.id, name: x.name };
            this.positions.push(position);
          });

          this._cdr.markForCheck();
        }
      },
      error: (err: any) => { //Failed
        alert(err.error?.message ?? err.error ?? err.message ?? "Unexpected Http Error")
      }
    })
  }

  loadDepartmentsList() {

    this.departments = [
      { id: null, name: "Select Department" }
    ];

    this._departmentsService.list().subscribe({
      next: (res: any) => {
        if (res?.length > 0) {
          res.forEach((x: any) => {
            let department: List = { id: x.id, name: x.name };
            this.departments.push(department);
          });

          this._cdr.markForCheck();
        }
      },
      error: (err: any) => { //Failed
        alert(err.error?.message ?? err.error ?? err.message ?? "Unexpected Http Error")
      }
    })
  }

  loadManagersList(empId?: number) {

    this.managers = [
      { id: null, name: "Select Manager" }
    ];

    this._employeesService.managersList(empId).subscribe({
      next: (res: any) => {
        if (res?.length > 0) {
          res.forEach((x: any) => {
            let manager: List = { id: x.id, name: x.name };
            this.managers.push(manager);
          });

          this._cdr.markForCheck();
        }
      },
      error: (err: any) => { //Failed
        alert(err.error?.message ?? err.error ?? err.message ?? "Unexpected Http Error")
      }
    })
  }

  loadEmployees() {
    this.employees = [];

    let searchObj = {
      name: this.searchEmployeeForm.value.name,
      positionId: this.searchEmployeeForm.value.positionId,
      isActive: this.searchEmployeeForm.value.isActive,
    };

    this._employeesService.getByCriteria(searchObj).subscribe(
      {
        next: (res: any) => { //Successful
          if (res?.length > 0) {

            res.forEach((x: any) => {
              let employee: Employee = {
                id: x.id,
                firstName: x.firstName,
                lastName: x.lastName,
                phoneNumber: x.phoneNumber,
                birthDate: x.birthDate,
                isActive: x.isActive,
                startDate: x.startDate,
                endDate: x.endDate,
                positionId: x.positionId,
                positionName: x.positionName,
                departmentId: x.departmentId,
                departmentName: x.departmentName,
                managerId: x.managerId,
                managerName: x.managerName,
                userId: x.userId,
                email: x.email,
                salary: x.salary
              };

              this.employees.push(employee)
            });

            this._cdr.markForCheck();
          }
        },
        error: (err: any) => { //Failed

          alert(err.error?.message ?? err.error ?? err.message ?? "Unexpected Http Error")
        }
      }
    )
  }

  saveEmployee() {

    let emp: Employee = {
      id: this.employeeForm.value.id ?? 0, //(this.employees[this.employees.length - 1]?.id ?? 0) + 1,
      firstName: this.employeeForm.value.firstName,
      lastName: this.employeeForm.value.lastName,
      email: this.employeeForm.value.email,
      birthDate: this.employeeForm.value.birthDate,
      salary: this.employeeForm.value.salary,
      phoneNumber: this.employeeForm.value.phoneNumber,
      startDate: this.employeeForm.value.startDate,
      endDate: this.employeeForm.value.endDate,
      departmentId: this.employeeForm.value.departmentId,
      managerId: this.employeeForm.value.managerId,
      positionId: this.employeeForm.value.positionId,
      isActive: this.employeeForm.value.isActive
    };

    if (!this.employeeForm.value.id) { // Add Employee
      this._employeesService.create(emp).subscribe({
        next: (res: any) => {

          this.loadEmployees();
          this.closeBtn?.nativeElement.click();
          this.resetForm();
        },
        error: (err: any) => { //Failed
          alert(err.error?.message ?? err.error ?? err.message ?? "Unexpected Http Error")
        }
      })

    }
    else { // Update Employee
      this._employeesService.update(emp).subscribe({
        next: (res: any) => {

          this.loadEmployees();
          this.closeBtn?.nativeElement.click();
          this.resetForm();
        },
        error: (err: any) => { //Failed
          alert(err.error?.message ?? err.error ?? err.message ?? "Unexpected Http Error")
        }
      })
    }

  }

  resetForm() {
    this.employeeForm.reset({
      isActive: false
    })
  }

  loadEmployeeForm(id: number) {
    this.loadSaveDialog(id);

    this._employeesService.getById(id).subscribe({
      next: (employee: any) => {
        if (employee) {
          this.employeeForm.patchValue({
            id: employee.id,
            firstName: employee.firstName,
            lastName: employee.lastName,
            email: employee.email,
            birthDate: this._datePipe.transform(employee.birthDate, 'yyyy-MM-dd'), // yyyy-MM-dd
            salary: employee.salary,
            isActive: employee.isActive,
            startDate: this._datePipe.transform(employee.startDate, 'yyyy-MM-dd'),
            endDate: this._datePipe.transform(employee.endDate, 'yyyy-MM-dd'),
            positionId: employee.positionId,
            departmentId: employee.departmentId,
            managerId: employee.managerId,
            phoneNumber: employee.phoneNumber,
          })
        }
      },
      error: (err: any) => { //Failed
        alert(err.error?.message ?? err.error ?? err.message ?? "Unexpected Http Error")
      }
    })

  }

  removeEmployee() {

    if(!this.employeeIdToBeDeleted){
      return;
    }

    this._employeesService.delete(this.employeeIdToBeDeleted).subscribe({
      next : res => {
        this.loadEmployees();
      },
      error: (err: any) => { //Failed
        alert(err.error?.message ?? err.error ?? err.message ?? "Unexpected Http Error")
      }
    })
  }

  displayConfirmDialog(id: number) {
    this.employeeIdToBeDeleted = id;
    this.showConfirmDialog = true;

    // setTimeout(() => {
    //   this.deleteDialogTitle = "Changed After 5 Seconds"

    //   this._cdr.detectChanges();
    // }, 10000)
  }

  changePage(pageNumber: number) {
    this.paginationConfig.currentPage = pageNumber;

  }

  confirmEmployeeDelete(isConfirmed: boolean) {
    if (isConfirmed) {
      this.removeEmployee();
    }

    this.employeeIdToBeDeleted = null;
    this.showConfirmDialog = false;
  }

}



