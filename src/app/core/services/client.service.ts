import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Client, ClientRequest, EligibiliteResponse } from '../models/driveeasy.models';

@Injectable({ providedIn: 'root' })
export class ClientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/clients';

  getAll(q?: string): Observable<Client[]> {
    let params = new HttpParams();
    if (q?.trim()) params = params.set('q', q.trim());
    return this.http.get<Client[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Client> {
    return this.http.get<Client>(`${this.baseUrl}/${id}`);
  }

  getEligibilite(id: number): Observable<EligibiliteResponse> {
    return this.http.get<EligibiliteResponse>(`${this.baseUrl}/${id}/eligibilite`);
  }

  create(payload: ClientRequest): Observable<Client> {
    return this.http.post<Client>(this.baseUrl, payload);
  }

  update(id: number, payload: ClientRequest): Observable<Client> {
    return this.http.put<Client>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
