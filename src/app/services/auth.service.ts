// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import {LoginRequest, LoginResponse, RegisterRequest, User} from "../interfaces/user.model";
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'jwt_token';
  private readonly USER_KEY  = 'current_user';
  private readonly API = `${environment.apiBaseUrl}/users`;

  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  currentUser$ = this.currentUserSubject.asObservable();

  private isAuthSubject = new BehaviorSubject<boolean>(this.hasToken());
  isAuthenticated$ = this.isAuthSubject.asObservable();

  constructor(private http: HttpClient) {}

  register(payload: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.API}/register`, payload);
  }

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API}/login`, payload).pipe(
      tap(res => {
        this.setToken(res.token);
        this.setUser(res.user);
        this.currentUserSubject.next(res.user);
        this.isAuthSubject.next(true);
      })
    );
  }

  logout(): void {
    // opcional: auditoría en backend
    this.http.post(`${this.API}/audit/logout`, {}).subscribe({ error: () => {} });

    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
    this.isAuthSubject.next(false);
  }

  getToken(): string | null { return localStorage.getItem(this.TOKEN_KEY); }
  hasToken(): boolean { return !!this.getToken(); }
  getCurrentUser(): User | null { return this.currentUserSubject.value; }
  isAdmin(): boolean { return this.getCurrentUser()?.role === 'ADMIN'; }

  private setToken(t: string){ localStorage.setItem(this.TOKEN_KEY, t); }
  private setUser(u: User){ localStorage.setItem(this.USER_KEY, JSON.stringify(u)); }
  private getUserFromStorage(): User | null {
    const raw = localStorage.getItem(this.USER_KEY); return raw ? JSON.parse(raw) : null;
  }
}
