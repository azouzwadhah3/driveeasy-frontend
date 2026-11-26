import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ClientService } from '../../core/services/client.service';
import { LocationService } from '../../core/services/location.service';
import { Client, EligibiliteResponse, LocationItem } from '../../core/models/driveeasy.models';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1>Fiche client</h1>
        <p>Informations détaillées, contrôle d'éligibilité et historique</p>
      </div>
      <a routerLink="/clients" class="btn btn-secondary">← Retour aux clients</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    @if (client(); as c) {
      <div class="detail-grid">
        <div class="card">
          <h3>{{ c.prenom }} {{ c.nom }}</h3>
          <p><strong>CIN :</strong> {{ c.cin }}</p>
          <p><strong>Email :</strong> {{ c.email }}</p>
          <p><strong>Téléphone :</strong> {{ c.telephone }}</p>
          <p><strong>Adresse :</strong> {{ c.adresse }}</p>
          <p><strong>Date de naissance :</strong> {{ c.dateNaissance }}</p>
          <p><strong>N° Permis :</strong> {{ c.numeroPermis }} (expire le {{ c.dateExpirationPermis }})</p>
          <p><strong>Catégorie :</strong> <span class="badge badge-info">{{ c.categorieClient }}</span></p>
        </div>

        @if (eligibilite(); as el) {
          <div class="card">
            <h3>Éligibilité à la location</h3>
            <div class="alert" [class.alert-success]="el.eligible" [class.alert-error]="!el.eligible">
              <strong>{{ el.eligible ? '✅ Éligible' : '❌ Non éligible' }}</strong> — {{ el.raison }}
            </div>
            <p><strong>Âge calculé :</strong> {{ el.age }} ans</p>
            <p><strong>Permis valide :</strong> {{ el.permisValide ? 'Oui' : 'Non (expiré)' }}</p>
            <p><strong>Niveau fidélité :</strong> {{ el.categorieClient }}</p>
          </div>
        }
      </div>
    }

    <div class="card" style="margin-top: 1.25rem;">
      <h3>Historique des locations</h3>
      @if (locations().length === 0) {
        <p style="color: var(--muted);">Aucune location enregistrée pour ce client.</p>
      } @else {
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Véhicule</th>
                <th>Période</th>
                <th>Montant total</th>
                <th>Pénalité</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              @for (loc of locations(); track loc.id) {
                <tr>
                  <td>#{{ loc.id }}</td>
                  <td>Véhicule #{{ loc.vehiculeId }}</td>
                  <td>{{ loc.dateDebut }} → {{ loc.dateFinPrevue }}</td>
                  <td>{{ loc.montantTotal | number:'1.2-2' }} DT</td>
                  <td>{{ loc.penalite | number:'1.2-2' }} DT</td>
                  <td><span class="badge badge-neutral">{{ loc.statut }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
    h3 { margin-top: 0; }
  `]
})
export class ClientDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly clientService = inject(ClientService);
  private readonly locationService = inject(LocationService);

  client = signal<Client | null>(null);
  eligibilite = signal<EligibiliteResponse | null>(null);
  locations = signal<LocationItem[]>([]);
  error = signal('');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.clientService.getById(id).subscribe({
      next: data => this.client.set(data),
      error: err => this.error.set(err.message)
    });
    this.clientService.getEligibilite(id).subscribe({
      next: data => this.eligibilite.set(data),
      error: err => this.error.set(err.message)
    });
    this.locationService.getAll({ clientId: id, page: 0, size: 50 }).subscribe({
      next: page => this.locations.set(page.content),
      error: err => this.error.set(err.message)
    });
  }
}
