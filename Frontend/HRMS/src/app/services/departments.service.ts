import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

@Service()
export class DepartmentsService {

    private _http = inject(HttpClient); // new HttpClient()
    private apiUrl = "https://localhost:7203/api/Departments";

    list(){

        return this._http.get(this.apiUrl + '/list');
    }
}
