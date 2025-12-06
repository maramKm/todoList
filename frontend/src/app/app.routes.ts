import { Routes } from '@angular/router';
import { LoginComponent } from './login.component';
import { RegisterComponent } from './register.component';
import { AppComponent } from './app.component';
import { authGuard } from './auth.guard';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    { path: 'todos', component: AppComponent, canActivate: [authGuard] },
    { path: '', redirectTo: '/todos', pathMatch: 'full' },
    { path: '**', redirectTo: '/todos' }
];
