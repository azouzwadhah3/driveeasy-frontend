import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LocationService } from '../../core/services/location.service';
import { LocationItem, StatutLocation } from '../../core/models/driveeasy.models';

@Component({
  selector: 'app-location-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1>Locations</h1>
        <p>Suivi du cycle de vie des locations : réservation, départ, retour et annulation</p>
      </div>
      <a routerLink="/locations/new" class="btn btn-primary">+ Nouvelle location</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    <div class="card" style="margin-bottom: 1rem;">
      <div class="form-grid">
        <div class="form-group">
          <label>Statut</label>
          <select [(ngModel)]="statut" (ngModelChange)="load(0)">
            <option value="">Tous</option>
            <option value="RESERVEE">Réservée</option>
            <option value="EN_COURS">En cours</option>
            <option value="TERMINEE">Terminée</option>
            <option value="ANNULEE">Annulée</option>
          </select>
        </div>
        <div class="form-group">
          <label>À partir du</label>
          <input type="date" [(ngModel)]="dateDebut" (ngModelChange)="load(0)">
        </div>
        <div class="form-group">
          <label>Jusqu'au</label>
          <input type="date" [(ngModel)]="dateFin" (ngModelChange)="load(0)">
        </div>
      </div>
    </div>

    <div class="card table-wrapper">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Client</th>
            <th>Véhicule</th>
            <th>Période</th>
            <th>Montant</th>
            <th>Pénalité</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (loc of items(); track loc.id) {
            <tr>
              <td>#{{ loc.id }}</td>
              <td><a [routerLink]="['/clients', loc.clientId]" class="link">Client #{{ loc.clientId }}</a></td>
              <td>Véhicule #{{ loc.vehiculeId }}</td>
              <td>{{ loc.dateDebut }} → {{ loc.dateFinPrevue }}</td>
              <td><strong>{{ loc.montantTotal | number:'1.2-2' }} DT</strong></td>
              <td>{{ loc.penalite | number:'1.2-2' }} DT</td>
              <td>
                <span class="badge"
                  [class.badge-info]="loc.statut === 'RESERVEE'"
                  [class.badge-warning]="loc.statut === 'EN_COURS'"
                  [class.badge-success]="loc.statut === 'TERMINEE'"
                  [class.badge-danger]="loc.statut === 'ANNULEE'">
                  {{ loc.statut }}
                </span>
              </td>
              <td class="actions-cell">
                @if (loc.statut === 'RESERVEE') {
                  <button class="btn btn-primary btn-sm" (click)="depart(loc.id)">Départ</button>
                  <button class="btn btn-danger btn-sm" (click)="annuler(loc.id)">Annuler</button>
                }
                @if (loc.statut === 'EN_COURS') {
                  <a [routerLink]="['/locations', loc.id, 'retour']" class="btn btn-warning btn-sm">Retour</a>
                }
                @if (loc.statut === 'TERMINEE') {
                  <a [routerLink]="['/locations', loc.id, 'retour']" class="btn btn-secondary btn-sm">Récapitulatif</a>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    @if (totalPages() > 1) {
      <div class="pagination">
        <button class="btn btn-secondary btn-sm" [disabled]="page() === 0" (click)="load(page() - 1)">Précédent</button>
        <span>Page {{ page() + 1 }} / {{ totalPages() }}</span>
        <button class="btn btn-secondary btn-sm" [disabled]="page() + 1 >= totalPages()" (click)="load(page() + 1)">Suivant</button>
      </div>
    }
  `,
  styles: [`
    .link { color: var(--primary); font-weight: 600; }
    .actions-cell { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1rem; }
  `]
})
export class LocationListComponent implements OnInit {
  private readonly locationService = inject(LocationService);

  items = signal<LocationItem[]>([]);
  page = signal(0);
  totalPages = signal(1);
  error = signal('');

  statut: StatutLocation | '' = '';
  dateDebut = '';
  dateFin = '';

  ngOnInit(): void {
    this.load(0);
  }

  load(p: number): void {
    this.error.set('');
    this.page.set(p);
    this.locationService.getAll({
      page: p,
      size: 8,
      statut: this.statut,
      dateDebut: this.dateDebut || undefined,
      dateFin: this.dateFin || undefined
    }).subscribe({
      next: res => {
        this.items.set(res.content);
        this.totalPages.set(Math.max(1, res.totalPages));
      },
      error: err => this.error.set(err.message)
    });
  }

  depart(id: number): void {
    this.locationService.depart(id).subscribe({
      next: () => this.load(this.page()),
      error: err => this.error.set(err.message)
    });
  }

  annuler(id: number): void {
    if (!confirm(`Annuler la réservation #${id} ?`)) return;
    this.locationService.annulation(id).subscribe({
      next: () => this.load(this.page()),
      error: err => this.error.set(err.message)
    });
  }
}
