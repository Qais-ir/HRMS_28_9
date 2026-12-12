import { inject, Injectable, Service } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Employee } from '../interfaces/employee.interface';

@Service()
// @Injectable({
//     providedIn: 'root'
// })
export class EmployeesService {

    // constructor(private _http: HttpClient){

    // }

    private _http = inject(HttpClient); // new HttpClient()
    private apiUrl = "https://localhost:7203/api/Employees";

    getByCriteria(seachObj: any){

        // let token = localStorage.getItem('token');
        // let headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

        let params = new HttpParams();
        params = params.set("PositionId",seachObj.positionId ?? "");
        params = params.set("Name", seachObj.name ?? "");
        params = params.set("IsActive", seachObj.isActive ?? "");

        return this._http.get(this.apiUrl, {params});
    }

    managersList(empId?: number){
        let params = new HttpParams();
        params = params.set("empId", empId ?? '');


        return this._http.get(this.apiUrl + "/managers-list", {params});
    }

    create(employee: Employee){

        return this._http.post(this.apiUrl, employee);
    }

    getById(id: number){
        return this._http.get(this.apiUrl + `/${id}` );
    }

    update(employee: Employee){
        return this._http.put(this.apiUrl + `/${employee.id}`, employee)
    }

    delete(id: number){
        return this._http.delete(this.apiUrl + `/${id}` );
    }
}
