import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ClientService } from '../../core/services/client.service';
import { VehiculeService } from '../../core/services/vehicule.service';
import { LocationService } from '../../core/services/location.service';
import { Client, EligibiliteResponse, SimulationResponse, Vehicule } from '../../core/models/driveeasy.models';

@Component({
  selector: 'app-location-wizard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1>Nouvelle location</h1>
        <p>Assistant guidé : client → période → véhicule disponible → simulation → confirmation</p>
      </div>
      <a routerLink="/locations" class="btn btn-secondary">← Retour aux locations</a>
    </div>

    <div class="steps-bar card">
      @for (label of stepLabels; track $index) {
        <div class="step" [class.active]="step() === $index + 1" [class.done]="step() > $index + 1">
          <span>{{ $index + 1 }}</span> {{ label }}
        </div>
      }
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    @if (step() === 1) {
      <div class="card">
        <h3>Étape 1 : Sélectionner un client</h3>
        <div class="form-group" style="max-width: 420px;">
          <label>Client</label>
          <select [(ngModel)]="selectedClientId" (ngModelChange)="checkClient($event)">
            <option [ngValue]="null">-- Choisir un client --</option>
            @for (c of clients(); track c.id) {
              <option [ngValue]="c.id">{{ c.prenom }} {{ c.nom }} ({{ c.cin }} — {{ c.categorieClient }})</option>
            }
          </select>
        </div>

        @if (eligibilite(); as el) {
          <div class="alert" style="margin-top: 1rem;" [class.alert-success]="el.eligible" [class.alert-error]="!el.eligible">
            {{ el.eligible ? '✅' : '❌' }} {{ el.raison }} (Âge : {{ el.age }} ans, Catégorie : {{ el.categorieClient }})
          </div>
        }

        <div class="wizard-actions">
          <button class="btn btn-primary" [disabled]="!eligibilite()?.eligible" (click)="step.set(2)">Suivant →</button>
        </div>
      </div>
    }

    @if (step() === 2) {
      <div class="card">
        <h3>Étape 2 : Choisir la période de location</h3>
        <div class="form-grid" style="max-width: 500px;">
          <div class="form-group">
            <label>Date de début</label>
            <input type="date" [(ngModel)]="dateDebut">
          </div>
          <div class="form-group">
            <label>Date de fin prévue</label>
            <input type="date" [(ngModel)]="dateFinPrevue">
          </div>
        </div>
        <div class="wizard-actions">
          <button class="btn btn-secondary" (click)="step.set(1)">← Précédent</button>
          <button class="btn btn-primary" [disabled]="!dateDebut || !dateFinPrevue || dateFinPrevue < dateDebut" (click)="loadAvailableVehicules()">
            Chercher véhicules disponibles →
          </button>
        </div>
      </div>
    }

    @if (step() === 3) {
      <div class="card">
        <h3>Étape 3 : Sélectionner un véhicule disponible</h3>
        @if (vehicules().length === 0) {
          <div class="alert alert-warning">Aucun véhicule disponible pour le moment.</div>
        } @else {
          <div class="vehicule-picker">
            @for (v of vehicules(); track v.id) {
              <div class="pick-card" [class.selected]="selectedVehiculeId === v.id" (click)="selectedVehiculeId = v.id">
                <strong>{{ v.marque }} {{ v.modele }}</strong>
                <span>{{ v.categorie }} • {{ v.carburant }} • {{ v.boite }}</span>
                <span class="price">{{ v.prixJournalier }} DT / jour</span>
              </div>
            }
          </div>
        }
        <div class="wizard-actions">
          <button class="btn btn-secondary" (click)="step.set(2)">← Précédent</button>
          <button class="btn btn-primary" [disabled]="!selectedVehiculeId" (click)="runSimulation()">Simuler le prix →</button>
        </div>
      </div>
    }

    @if (step() === 4 && simulation(); as sim) {
      <div class="card">
        <h3>Étape 4 : Simulation tarifaire</h3>
        <div class="summary-box">
          <p><strong>Durée :</strong> {{ sim.nbJours }} jour(s)</p>
          <p><strong>Tarif journalier :</strong> {{ sim.prixJournalier | number:'1.2-2' }} DT</p>
          <p><strong>Montant brut :</strong> {{ sim.montantBrut | number:'1.2-2' }} DT</p>
          <p><strong>Catégorie client :</strong> {{ sim.categorieClient }} (remise {{ sim.remisePourcent }}%)</p>
          <p><strong>Remise fidélité :</strong> -{{ sim.montantRemise | number:'1.2-2' }} DT</p>
          <p class="total">Total estimé : {{ sim.montantTotal | number:'1.2-2' }} DT</p>
        </div>
        <div class="wizard-actions">
          <button class="btn btn-secondary" (click)="step.set(3)">← Précédent</button>
          <button class="btn btn-primary" (click)="step.set(5)">Continuer vers confirmation →</button>
        </div>
      </div>
    }

    @if (step() === 5 && simulation(); as sim) {
      <div class="card">
        <h3>Étape 5 : Confirmation de la réservation</h3>
        <p>Vous êtes sur le point de créer une réservation du <strong>{{ dateDebut }}</strong> au <strong>{{ dateFinPrevue }}</strong> pour un montant total de <strong>{{ sim.montantTotal | number:'1.2-2' }} DT</strong>.</p>
        <div class="wizard-actions">
          <button class="btn btn-secondary" (click)="step.set(4)">← Précédent</button>
          <button class="btn btn-success" [disabled]="submitting()" (click)="confirm()">
            {{ submitting() ? 'Création en cours...' : '✅ Confirmer la réservation' }}
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    .steps-bar { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
    .step { display: flex; align-items: center; gap: 0.4rem; color: var(--muted); font-weight: 600; font-size: 0.88rem;
      span { width: 24px; height: 24px; border-radius: 50%; background: #27272a; color: #e4e4e7; display: grid; place-items: center; font-size: 0.78rem; }
      &.active { color: var(--primary); span { background: var(--primary); color: #fff; } }
      &.done { color: var(--success); span { background: var(--success); color: #fff; } }
    }
    .wizard-actions { display: flex; gap: 0.75rem; margin-top: 1.25rem; }
    .vehicule-picker { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 0.85rem; }
    .pick-card {
      border: 1px solid var(--border-strong); background: #141418; border-radius: 10px; padding: 0.9rem; cursor: pointer;
      display: flex; flex-direction: column; gap: 0.3rem;
      &.selected { border-color: var(--primary); background: rgba(249, 115, 22, 0.1); }
      .price { font-weight: 800; color: var(--primary); margin-top: 0.25rem; }
    }
    .summary-box { background: #18181b; border: 1px solid var(--border); padding: 1rem; border-radius: 8px;
      .total { font-size: 1.25rem; font-weight: 800; color: var(--primary); margin-bottom: 0; }
    }
  `]
})
export class LocationWizardComponent implements OnInit {
  private readonly clientService = inject(ClientService);
  private readonly vehiculeService = inject(VehiculeService);
  private readonly locationService = inject(LocationService);
  private readonly router = inject(Router);

  stepLabels = ['Client', 'Période', 'Véhicule', 'Simulation', 'Confirmation'];
  step = signal(1);
  clients = signal<Client[]>([]);
  vehicules = signal<Vehicule[]>([]);
  eligibilite = signal<EligibiliteResponse | null>(null);
  simulation = signal<SimulationResponse | null>(null);
  error = signal('');
  submitting = signal(false);

  selectedClientId: number | null = null;
  selectedVehiculeId: number | null = null;
  dateDebut = new Date().toISOString().slice(0, 10);
  dateFinPrevue = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

  ngOnInit(): void {
    this.clientService.getAll().subscribe({
      next: data => this.clients.set(data),
      error: err => this.error.set(err.message)
    });
  }

  checkClient(clientId: number | null): void {
    this.eligibilite.set(null);
    this.error.set('');
    if (!clientId) return;
    this.clientService.getEligibilite(clientId).subscribe({
      next: data => this.eligibilite.set(data),
      error: err => this.error.set(err.message)
    });
  }

  loadAvailableVehicules(): void {
    this.error.set('');
    this.vehiculeService.getDisponibles(this.dateDebut, this.dateFinPrevue).subscribe({
      next: data => {
        this.vehicules.set(data);
        this.step.set(3);
      },
      error: err => this.error.set(err.message)
    });
  }

  runSimulation(): void {
    if (!this.selectedClientId || !this.selectedVehiculeId) return;
    this.error.set('');
    this.locationService.simulate({
      clientId: this.selectedClientId,
      vehiculeId: this.selectedVehiculeId,
      dateDebut: this.dateDebut,
      dateFinPrevue: this.dateFinPrevue
    }).subscribe({
      next: sim => {
        this.simulation.set(sim);
        this.step.set(4);
      },
      error: err => this.error.set(err.message)
    });
  }

  confirm(): void {
    if (!this.selectedClientId || !this.selectedVehiculeId) return;
    this.submitting.set(true);
    this.error.set('');
    this.locationService.create({
      clientId: this.selectedClientId,
      vehiculeId: this.selectedVehiculeId,
      dateDebut: this.dateDebut,
      dateFinPrevue: this.dateFinPrevue
    }).subscribe({
      next: () => this.router.navigate(['/locations']),
      error: err => {
        this.error.set(err.message);
        this.submitting.set(false);
      }
    });
  }
}
