import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

@Service()
export class LookupsService {

    private _http = inject(HttpClient); // new HttpClient()
    private apiUrl = "https://localhost:7203/api/Lookups";

    byMajorCode(majorCode: number){

        return this._http.get(this.apiUrl+ `/by-major-code/${majorCode}`)

    }
}
