import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

@Service()
export class AuthService {

    
    private _http = inject(HttpClient); // new HttpClient()
    private apiUrl = "https://localhost:7203/api/Auth";

    login(loginForm: any){
        return this._http.post(this.apiUrl, loginForm);
    }
}
