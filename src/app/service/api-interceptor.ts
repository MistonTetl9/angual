import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { Auth } from './auth';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const authSvc = inject(Auth);
  const router = inject(Router);

  const addTokenHeader = (req: HttpRequest<any>): HttpRequest<any> => {
    //const token = authSvc.getAccessToken();
    const society = authSvc.getAccessSociety();
    // if (token)
    return req.clone({
      setHeaders: {
        //Authorization: `Bearer ${token}`,
        'RSG-ID': `${Date.now()}-WEB`,
        'RSG-PARAMS': JSON.stringify({ appVersion: 1 }),
        so: String(society) || '0',
      },
    });
  };

  const handle401Error = (
    req: HttpRequest<any>,
    next: HttpHandlerFn,
  ): Observable<HttpEvent<any>> => {
    return authSvc.refreshToken().pipe(
      switchMap((tokens) => {
        // Update token of the request orignal
        const authReq = req.clone({
          setHeaders: {
            //Authorization: `Bearer ${tokens.accessToken}`,
            'RSG-ID': `${Date.now()}-WEB`,
            'RSG-PARAMS': JSON.stringify({ appVersion: 1 }),
          },
        });
        return next(authReq);
      }),
      catchError((err) => {
        // If refresh token fails, logout and redirect to login
        authSvc.logout();
        setTimeout(() => {
          router.navigate(['/login']);
          location.reload();
        }, 800);
        return throwError(() => err);
      }),
    );
  };

  // Clone the request and add the authorization header
  const authReq = addTokenHeader(req);

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !authReq.url.includes('/refresh-token')) {
        return handle401Error(authReq, next);
      }
      return throwError(() => error);
    }),
  );
};
