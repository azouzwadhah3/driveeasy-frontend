import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { VehiculeService } from '../../core/services/vehicule.service';
import { VehiculeRequest } from '../../core/models/driveeasy.models';

@Component({
  selector: 'app-vehicule-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1>{{ isEdit() ? 'Modifier le véhicule' : 'Nouveau véhicule' }}</h1>
        <p>Renseignez les caractéristiques et le tarif journalier</p>
      </div>
      <a routerLink="/vehicules" class="btn btn-secondary">← Retour au catalogue</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    <form [formGroup]="form" (ngSubmit)="submit()" class="card">
      <div class="form-grid">
        <div class="form-group">
          <label>Immatriculation *</label>
          <input formControlName="immatriculation" placeholder="Ex: 235-TUN-1234">
          @if (form.controls.immatriculation.touched && form.controls.immatriculation.invalid) {
            <span class="error-text">Immatriculation requise</span>
          }
        </div>
        <div class="form-group">
          <label>Marque *</label>
          <input formControlName="marque" placeholder="Ex: Peugeot">
        </div>
        <div class="form-group">
          <label>Modèle *</label>
          <input formControlName="modele" placeholder="Ex: 208">
        </div>
        <div class="form-group">
          <label>Catégorie *</label>
          <select formControlName="categorie">
            <option value="CITADINE">Citadine</option>
            <option value="BERLINE">Berline</option>
            <option value="SUV">SUV</option>
            <option value="UTILITAIRE">Utilitaire</option>
          </select>
        </div>
        <div class="form-group">
          <label>Année *</label>
          <input type="number" formControlName="annee">
        </div>
        <div class="form-group">
          <label>Couleur *</label>
          <input formControlName="couleur">
        </div>
        <div class="form-group">
          <label>Carburant *</label>
          <select formControlName="carburant">
            <option value="ESSENCE">Essence</option>
            <option value="DIESEL">Diesel</option>
            <option value="HYBRIDE">Hybride</option>
            <option value="ELECTRIQUE">Électrique</option>
          </select>
        </div>
        <div class="form-group">
          <label>Boîte *</label>
          <select formControlName="boite">
            <option value="MANUELLE">Manuelle</option>
            <option value="AUTOMATIQUE">Automatique</option>
          </select>
        </div>
        <div class="form-group">
          <label>Nombre de places *</label>
          <input type="number" formControlName="nbPlaces">
        </div>
        <div class="form-group">
          <label>Kilométrage *</label>
          <input type="number" formControlName="kilometrage">
        </div>
        <div class="form-group">
          <label>Prix journalier (DT) *</label>
          <input type="number" step="0.01" formControlName="prixJournalier">
        </div>
        <div class="form-group">
          <label>Statut</label>
          <select formControlName="statut">
            <option value="DISPONIBLE">Disponible</option>
            <option value="LOUE">Loué</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>
      </div>

      <div class="form-group" style="margin-top: 1rem;">
        <label>URL de l'image</label>
        <input formControlName="imageUrl" placeholder="https://...">
      </div>

      <div style="margin-top: 1.25rem; display: flex; gap: 0.75rem;">
        <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
          {{ saving() ? 'Enregistrement...' : (isEdit() ? 'Mettre à jour' : 'Créer le véhicule') }}
        </button>
        <a routerLink="/vehicules" class="btn btn-secondary">Annuler</a>
      </div>
    </form>
  `
})
export class VehiculeFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vehiculeService = inject(VehiculeService);

  isEdit = signal(false);
  vehiculeId = signal<number | null>(null);
  saving = signal(false);
  error = signal('');

  form = this.fb.nonNullable.group({
    immatriculation: ['', Validators.required],
    marque: ['', Validators.required],
    modele: ['', Validators.required],
    categorie: ['CITADINE' as VehiculeRequest['categorie'], Validators.required],
    annee: [new Date().getFullYear(), [Validators.required, Validators.min(1990), Validators.max(new Date().getFullYear())]],
    couleur: ['', Validators.required],
    carburant: ['ESSENCE' as VehiculeRequest['carburant'], Validators.required],
    boite: ['MANUELLE' as VehiculeRequest['boite'], Validators.required],
    nbPlaces: [5, [Validators.required, Validators.min(2)]],
    kilometrage: [0, [Validators.required, Validators.min(0)]],
    prixJournalier: [100, [Validators.required, Validators.min(0.01)]],
    statut: ['DISPONIBLE' as VehiculeRequest['statut'], Validators.required],
    imageUrl: ['']
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.isEdit.set(true);
      this.vehiculeId.set(id);
      this.vehiculeService.getById(id).subscribe({
        next: v => this.form.patchValue(v),
        error: err => this.error.set(err.message)
      });
    }
  }

  submit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set('');
    const payload = this.form.getRawValue();
    const obs = this.isEdit()
      ? this.vehiculeService.update(this.vehiculeId()!, payload)
      : this.vehiculeService.create(payload);

    obs.subscribe({
      next: () => this.router.navigate(['/vehicules']),
      error: err => {
        this.error.set(err.message);
        this.saving.set(false);
      }
    });
  }
}
