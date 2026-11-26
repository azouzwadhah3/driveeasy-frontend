import { Routes } from '@angular/router';
import { agencyAuthGuard } from './core/guards/agency-auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    canActivate: [agencyAuthGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'vehicules',
    canActivate: [agencyAuthGuard],
    loadComponent: () => import('./features/vehicules/vehicule-list.component').then(m => m.VehiculeListComponent)
  },
  {
    path: 'vehicules/new',
    canActivate: [agencyAuthGuard],
    loadComponent: () => import('./features/vehicules/vehicule-form.component').then(m => m.VehiculeFormComponent)
  },
  {
    path: 'vehicules/:id/edit',
    canActivate: [agencyAuthGuard],
    loadComponent: () => import('./features/vehicules/vehicule-form.component').then(m => m.VehiculeFormComponent)
  },
  {
    path: 'clients',
    canActivate: [agencyAuthGuard],
    loadComponent: () => import('./features/clients/client-list.component').then(m => m.ClientListComponent)
  },
  {
    path: 'clients/:id',
    canActivate: [agencyAuthGuard],
    loadComponent: () => import('./features/clients/client-detail.component').then(m => m.ClientDetailComponent)
  },
  {
    path: 'locations',
    canActivate: [agencyAuthGuard],
    loadComponent: () => import('./features/locations/location-list.component').then(m => m.LocationListComponent)
  },
  {
    path: 'locations/new',
    canActivate: [agencyAuthGuard],
    loadComponent: () => import('./features/locations/location-wizard.component').then(m => m.LocationWizardComponent)
  },
  {
    path: 'locations/:id/retour',
    canActivate: [agencyAuthGuard],
    loadComponent: () => import('./features/locations/location-retour.component').then(m => m.LocationRetourComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];
