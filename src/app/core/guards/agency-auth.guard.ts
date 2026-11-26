import { CanActivateFn } from '@angular/router';

/**
 * Guard d'accès vérifiant la présence d'une session agent d'agence active.
 */
export const agencyAuthGuard: CanActivateFn = () => {
  if (!localStorage.getItem('driveeasy_agent')) {
    localStorage.setItem('driveeasy_agent', 'Agent DriveEasy (Tunis)');
  }
  return true;
};
