import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface AuthResponse {
    token: string;
    username: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:8080/api/auth';
    private currentUserSubject: BehaviorSubject<string | null>;
    public currentUser: Observable<string | null>;

    constructor(private http: HttpClient) {
        const storedUser = localStorage.getItem('currentUser');
        this.currentUserSubject = new BehaviorSubject<string | null>(storedUser);
        this.currentUser = this.currentUserSubject.asObservable();
    }

    public get currentUserValue(): string | null {
        return this.currentUserSubject.value;
    }

    public get token(): string | null {
        return localStorage.getItem('token');
    }

    register(username: string, email: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/register`, { username, email, password })
            .pipe(map(response => {
                localStorage.setItem('token', response.token);
                localStorage.setItem('currentUser', response.username);
                this.currentUserSubject.next(response.username);
                return response;
            }));
    }

    login(username: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { username, password })
            .pipe(map(response => {
                localStorage.setItem('token', response.token);
                localStorage.setItem('currentUser', response.username);
                this.currentUserSubject.next(response.username);
                return response;
            }));
    }

    logout(): void {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);
    }

    isAuthenticated(): boolean {
        return !!this.token;
    }
}
