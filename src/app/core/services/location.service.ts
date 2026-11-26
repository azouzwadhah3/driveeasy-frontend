import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  LocationDetail,
  LocationItem,
  LocationRequest,
  PageResponse,
  SimulationResponse,
  Statistiques,
  StatutLocation
} from '../models/driveeasy.models';

@Injectable({ providedIn: 'root' })
export class LocationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/locations';

  getAll(filters?: {
    page?: number;
    size?: number;
    statut?: StatutLocation | '';
    clientId?: number;
    vehiculeId?: number;
    dateDebut?: string;
    dateFin?: string;
  }): Observable<PageResponse<LocationItem>> {
    let params = new HttpParams()
      .set('page', filters?.page ?? 0)
      .set('size', filters?.size ?? 10);
    if (filters?.statut) params = params.set('statut', filters.statut);
    if (filters?.clientId) params = params.set('clientId', filters.clientId);
    if (filters?.vehiculeId) params = params.set('vehiculeId', filters.vehiculeId);
    if (filters?.dateDebut) params = params.set('dateDebut', filters.dateDebut);
    if (filters?.dateFin) params = params.set('dateFin', filters.dateFin);
    return this.http.get<PageResponse<LocationItem>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<LocationDetail> {
    return this.http.get<LocationDetail>(`${this.baseUrl}/${id}`);
  }

  simulate(payload: LocationRequest): Observable<SimulationResponse> {
    return this.http.post<SimulationResponse>(`${this.baseUrl}/simulation`, payload);
  }

  create(payload: LocationRequest): Observable<LocationItem> {
    return this.http.post<LocationItem>(this.baseUrl, payload);
  }

  depart(id: number): Observable<LocationItem> {
    return this.http.patch<LocationItem>(`${this.baseUrl}/${id}/depart`, {});
  }

  retour(id: number, kmRetour: number, dateRetourEffectif?: string): Observable<LocationItem> {
    return this.http.patch<LocationItem>(`${this.baseUrl}/${id}/retour`, {
      kmRetour,
      dateRetourEffectif: dateRetourEffectif || null
    });
  }

  annulation(id: number): Observable<LocationItem> {
    return this.http.patch<LocationItem>(`${this.baseUrl}/${id}/annulation`, {});
  }

  getStatistiques(): Observable<Statistiques> {
    return this.http.get<Statistiques>(`${this.baseUrl}/statistiques`);
  }
}
