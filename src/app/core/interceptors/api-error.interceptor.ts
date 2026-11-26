import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/**
 * Intercepteur HTTP ajoutant les en-têtes applicatifs et normalisant les erreurs API.
 */
export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const cloned = req.clone({
    setHeaders: {
      'X-Client-App': 'driveeasy-angular-22'
    }
  });

  return next(cloned).pipe(
    catchError((error: HttpErrorResponse) => {
      const message = error.error?.message || error.message || 'Erreur de communication avec le serveur';
      return throwError(() => new Error(message));
    })
  );
};
