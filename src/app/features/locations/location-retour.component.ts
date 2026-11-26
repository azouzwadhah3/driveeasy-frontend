import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LocationService } from '../../core/services/location.service';
import { LocationDetail } from '../../core/models/driveeasy.models';

@Component({
  selector: 'app-location-retour',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-header no-print">
      <div>
        <h1>Retour de véhicule & Récapitulatif</h1>
        <p>Saisie du kilométrage, calcul des pénalités de retard et reçu imprimable</p>
      </div>
      <a routerLink="/locations" class="btn btn-secondary">← Retour aux locations</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    @if (detail(); as d) {
      <div class="card receipt">
        <div class="receipt-head">
          <div>
            <h2>DriveEasy — Bon de Location #{{ d.id }}</h2>
            <p class="muted">Créé le {{ d.dateCreation | date:'dd/MM/yyyy HH:mm' }}</p>
          </div>
          <span class="badge" [class.badge-success]="d.statut === 'TERMINEE'" [class.badge-warning]="d.statut === 'EN_COURS'">
            {{ d.statut }}
          </span>
        </div>

        <div class="info-grid">
          <div>
            <h4>Client</h4>
            <p>{{ d.client?.prenom }} {{ d.client?.nom }} ({{ d.client?.cin }})</p>
            <p>{{ d.client?.email }} • {{ d.client?.telephone }}</p>
          </div>
          <div>
            <h4>Véhicule</h4>
            <p>{{ d.vehicule?.marque }} {{ d.vehicule?.modele }} ({{ d.vehicule?.immatriculation }})</p>
            <p>Tarif appliqué : {{ d.prixJournalierApplique | number:'1.2-2' }} DT / jour</p>
          </div>
        </div>

        <hr>

        @if (d.statut === 'EN_COURS') {
          <div class="form-grid no-print">
            <div class="form-group">
              <label>Kilométrage au départ</label>
              <input type="number" [value]="d.kmDepart" disabled>
            </div>
            <div class="form-group">
              <label>Kilométrage au retour *</label>
              <input type="number" [(ngModel)]="kmRetour" [min]="d.kmDepart">
            </div>
            <div class="form-group">
              <label>Date de retour effectif</label>
              <input type="date" [(ngModel)]="dateRetourEffectif">
            </div>
          </div>

          <div class="alert alert-warning" style="margin-top: 1rem;">
            Retard estimé : <strong>{{ estimatedDelayDays() }} jour(s)</strong> —
            Pénalité estimée (1,5× tarif/jour) : <strong>{{ estimatedPenalty() | number:'1.2-2' }} DT</strong>
          </div>

          <button class="btn btn-primary no-print" [disabled]="saving() || kmRetour < d.kmDepart" (click)="submitRetour()">
            {{ saving() ? 'Validation...' : 'Valider le retour' }}
          </button>
        } @else {
          <div class="totals">
            <p><strong>Période prévue :</strong> {{ d.dateDebut }} → {{ d.dateFinPrevue }}</p>
            <p><strong>Date de retour effectif :</strong> {{ d.dateRetourEffectif || '-' }}</p>
            <p><strong>Kilométrage :</strong> {{ d.kmDepart }} km → {{ d.kmRetour ?? '-' }} km</p>
            <p><strong>Pénalités de retard :</strong> {{ d.penalite | number:'1.2-2' }} DT</p>
            <p class="grand-total">Montant final facturé : {{ d.montantTotal | number:'1.2-2' }} DT</p>
          </div>

          <button class="btn btn-primary no-print" style="margin-top: 1rem;" (click)="printReceipt()">
            🖨️ Imprimer le récapitulatif
          </button>
        }
      </div>
    }
  `,
  styles: [`
    .receipt-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;
      h2 { margin: 0; }
      .muted { color: var(--muted); margin: 0.25rem 0 0; }
    }
    .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem;
      h4 { margin: 0 0 0.35rem; color: var(--muted); font-size: 0.85rem; text-transform: uppercase; }
      p { margin: 0.2rem 0; }
    }
    hr { border: none; border-top: 1px solid var(--border); margin: 1.25rem 0; }
    .grand-total { font-size: 1.3rem; font-weight: 800; color: var(--primary); }
  `]
})
export class LocationRetourComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly locationService = inject(LocationService);

  detail = signal<LocationDetail | null>(null);
  error = signal('');
  saving = signal(false);

  kmRetour = 0;
  dateRetourEffectif = new Date().toISOString().slice(0, 10);

  estimatedDelayDays = computed(() => {
    const d = this.detail();
    if (!d || !this.dateRetourEffectif) return 0;
    const prevue = new Date(d.dateFinPrevue).getTime();
    const eff = new Date(this.dateRetourEffectif).getTime();
    return Math.max(0, Math.round((eff - prevue) / 86400000));
  });

  estimatedPenalty = computed(() => {
    const d = this.detail();
    if (!d) return 0;
    return this.estimatedDelayDays() * d.prixJournalierApplique * 1.5;
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadDetail(id);
  }

  loadDetail(id: number): void {
    this.locationService.getById(id).subscribe({
      next: d => {
        this.detail.set(d);
        this.kmRetour = d.kmRetour ?? d.kmDepart + 100;
      },
      error: err => this.error.set(err.message)
    });
  }

  submitRetour(): void {
    const d = this.detail();
    if (!d) return;
    this.saving.set(true);
    this.error.set('');
    this.locationService.retour(d.id, this.kmRetour, this.dateRetourEffectif).subscribe({
      next: () => {
        this.saving.set(false);
        this.loadDetail(d.id);
      },
      error: err => {
        this.error.set(err.message);
        this.saving.set(false);
      }
    });
  }

  printReceipt(): void {
    window.print();
  }
}
