import { Component } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
})
export class LoginComponent {

  constructor(private _authService: AuthService,
    private router: Router
  ){

  }

  loginForm = new FormGroup({
    username: new FormControl(null, [Validators.required]),
    password: new FormControl(null, [Validators.required]),
  });


  login(){

    let loginObj = {
      username: this.loginForm.value.username,
      password: this.loginForm.value.password,
    };

    this._authService.login(loginObj).subscribe({
      next: (res : any) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('role', res.role);
        this.router.navigate(['/'])
      },
      error: err => {
        alert(err.error?.message ?? err.error ?? err.message ?? "Unexpected Http Error")
      }
    })
  }

}
