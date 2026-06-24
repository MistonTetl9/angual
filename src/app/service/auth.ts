import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CipherService } from '@app/shared/encrypted/cipher';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ApiResponse } from './api';
import { environment } from '@env/environment';
import { Endpoinds } from '@app/shared/endpoints';

interface AuthTokens {
  reset: boolean;
  role: number;
  lict_id: string;
  society: number;
  user: string;
  userid: number;
  accessToken: string;
  refreshToken: string;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private http = inject(HttpClient);
  private encrypt = inject(CipherService);
  private tokensSubject = new BehaviorSubject<AuthTokens | null>(null);
  public tokens$ = this.tokensSubject.asObservable();

  constructor() {
    // Cargar tokens del localStorage al iniciar
    const tokens = localStorage.getItem('authTokens');
    if (tokens) {
      this.tokensSubject.next(JSON.parse(tokens));
    }
  }

  forgot(email: string): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${environment.apiUrl}${Endpoinds.FORGOT}`, {
      email,
    });
  }

  reset(password: string, email: string, token: string): Observable<ApiResponse<string>> {
    const passHash = this.encrypt.Encrypted(password);
    return this.http.post<ApiResponse<string>>(
      `${environment.apiUrl}${Endpoinds.RESET}`,
      {
        email: email,
        password: passHash,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  }

  login(user: string, password: string): Observable<ApiResponse<AuthTokens>> {
    const passHash = this.encrypt.Encrypted(password);
    return this.http.post<ApiResponse<AuthTokens>>(
      `${environment.apiUrl}${Endpoinds.LOGIN}`,
      {
        user_name: user,
        user_pass: passHash,
      },
      {
        withCredentials: true,
      },
    );
  }

  refreshToken(): Observable<AuthTokens> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    return this.http
      .post<AuthTokens>(
        `${environment.apiUrl}${Endpoinds.REFRESH_TOKEN}`,
        {
          refreshToken,
        },
        {
          withCredentials: true,
        },
      )
      .pipe(
        tap((tokens) => {
          this.storeTokens(tokens);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem('authTokens');
    this.tokensSubject.next(null);
    this.http
      .get<ApiResponse<string>>(`${environment.apiUrl}${Endpoinds.LOGOUT}`, {
        withCredentials: true,
      })
      .subscribe();
  }

  storeTokens(tokens: AuthTokens): void {
    localStorage.setItem('authTokens', JSON.stringify(tokens));
    this.tokensSubject.next(tokens);
  }

  getAccessToken(): string | null {
    // return this.tokensSubject.value?.accessToken
    return this.tokensSubject.value?.user || null;
  }

  getRefreshToken(): string | null {
    // return this.tokensSubject.value?.refreshToken
    return this.tokensSubject.value?.user || null;
  }

  getAccessSociety(): number | null {
    return this.tokensSubject.value?.society || 0;
  }

  userRemoveToken(): void {
    localStorage.removeItem('token');
  }

  get isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }
}
