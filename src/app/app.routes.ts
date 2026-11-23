import { Routes } from '@angular/router';
import { LoginComponent } from './main/login/login.component';
import { main } from './main/main.routes';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // 1. Unprotected public authentication route
  { path: 'login', component: LoginComponent },
  {
    path: '',
    canActivate: [roleGuard], 
    children: [
      ...main,
    ],
  },
  // { path: '**', redirectTo: 'login' },
];
