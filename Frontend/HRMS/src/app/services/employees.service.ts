import { inject, Injectable, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

@Service()
// @Injectable({
//     providedIn: 'root'
// })
export class EmployeesService {

    // constructor(private _http: HttpClient){

    // }

    private _http = inject(HttpClient); // new HttpClient()

    getByCriteria(){
        let params = new HttpParams();
        params = params.set("PositionId", "");
        params = params.set("Name", "");
        params = params.set("IsActive", "");

        return this._http.get("https://localhost:7203/api/Employees", {params});
    }

}
