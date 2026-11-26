import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VehiculeService } from '../../core/services/vehicule.service';
import { Carburant, CategorieVehicule, StatutVehicule, Vehicule } from '../../core/models/driveeasy.models';

@Component({
  selector: 'app-vehicule-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1>Catalogue des véhicules</h1>
        <p>Gérez le parc automobile, les tarifs et la disponibilité</p>
      </div>
      <a routerLink="/vehicules/new" class="btn btn-primary">+ Ajouter un véhicule</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    <div class="card filters-card">
      <div class="form-grid">
        <div class="form-group">
          <label>Catégorie</label>
          <select [(ngModel)]="categorie" (ngModelChange)="load()">
            <option value="">Toutes</option>
            <option value="CITADINE">Citadine</option>
            <option value="BERLINE">Berline</option>
            <option value="SUV">SUV</option>
            <option value="UTILITAIRE">Utilitaire</option>
          </select>
        </div>
        <div class="form-group">
          <label>Carburant</label>
          <select [(ngModel)]="carburant" (ngModelChange)="load()">
            <option value="">Tous</option>
            <option value="ESSENCE">Essence</option>
            <option value="DIESEL">Diesel</option>
            <option value="HYBRIDE">Hybride</option>
            <option value="ELECTRIQUE">Électrique</option>
          </select>
        </div>
        <div class="form-group">
          <label>Statut</label>
          <select [(ngModel)]="statut" (ngModelChange)="load()">
            <option value="">Tous</option>
            <option value="DISPONIBLE">Disponible</option>
            <option value="LOUE">Loué</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>
        <div class="form-group">
          <label>Prix max / jour (DT)</label>
          <input type="number" [(ngModel)]="prixMax" (ngModelChange)="load()" placeholder="Ex: 200">
        </div>
        <div class="form-group">
          <label>Trier par</label>
          <select [(ngModel)]="sortBy" (ngModelChange)="page.set(0)">
            <option value="prixAsc">Prix croissant</option>
            <option value="prixDesc">Prix décroissant</option>
            <option value="anneeDesc">Plus récents</option>
          </select>
        </div>
      </div>
    </div>

    <div class="cards-grid">
      @for (v of pagedVehicules(); track v.id) {
        <div class="card vehicule-card">
          <div class="img-wrap">
            <img [src]="v.imageUrl || 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=600'" [alt]="v.marque + ' ' + v.modele">
            <span class="badge status-pill"
              [class.badge-success]="v.statut === 'DISPONIBLE'"
              [class.badge-info]="v.statut === 'LOUE'"
              [class.badge-warning]="v.statut === 'MAINTENANCE'">
              {{ v.statut }}
            </span>
          </div>
          <div class="card-body">
            <div class="title-row">
              <h3>{{ v.marque }} {{ v.modele }}</h3>
              <span class="price">{{ v.prixJournalier }} DT<span>/j</span></span>
            </div>
            <p class="meta">{{ v.immatriculation }} • {{ v.categorie }} • {{ v.annee }}</p>
            <div class="specs">
              <span>⛽ {{ v.carburant }}</span>
              <span>⚙️ {{ v.boite }}</span>
              <span>💺 {{ v.nbPlaces }} pl.</span>
              <span>🛣️ {{ v.kilometrage | number }} km</span>
            </div>
            <div class="actions">
              <a [routerLink]="['/vehicules', v.id, 'edit']" class="btn btn-secondary btn-sm">Modifier</a>
              <button class="btn btn-danger btn-sm" (click)="remove(v)" [disabled]="v.statut === 'LOUE'">Supprimer</button>
            </div>
          </div>
        </div>
      }
    </div>

    @if (totalPages() > 1) {
      <div class="pagination">
        <button class="btn btn-secondary btn-sm" [disabled]="page() === 0" (click)="page.set(page() - 1)">Précédent</button>
        <span>Page {{ page() + 1 }} / {{ totalPages() }}</span>
        <button class="btn btn-secondary btn-sm" [disabled]="page() + 1 >= totalPages()" (click)="page.set(page() + 1)">Suivant</button>
      </div>
    }
  `,
  styles: [`
    .filters-card { margin-bottom: 1.25rem; }
    .cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 1.15rem; }
    .vehicule-card { padding: 0; overflow: hidden; display: flex; flex-direction: column; }
    .img-wrap { position: relative; height: 170px; background: #e2e8f0;
      img { width: 100%; height: 100%; object-fit: cover; }
      .status-pill { position: absolute; top: 10px; right: 10px; }
    }
    .card-body { padding: 1rem; display: flex; flex-direction: column; gap: 0.6rem; flex: 1; }
    .title-row { display: flex; justify-content: space-between; align-items: baseline;
      h3 { margin: 0; font-size: 1.05rem; }
      .price { font-weight: 800; color: var(--primary); font-size: 1.1rem; span { font-size: 0.75rem; color: var(--muted); } }
    }
    .meta { margin: 0; font-size: 0.82rem; color: var(--muted); }
    .specs { display: flex; flex-wrap: wrap; gap: 0.5rem; font-size: 0.78rem; color: #334155; }
    .actions { display: flex; gap: 0.5rem; margin-top: auto; padding-top: 0.5rem; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1.5rem; }
  `]
})
export class VehiculeListComponent implements OnInit {
  private readonly vehiculeService = inject(VehiculeService);

  vehicules = signal<Vehicule[]>([]);
  error = signal('');

  categorie: CategorieVehicule | '' = '';
  carburant: Carburant | '' = '';
  statut: StatutVehicule | '' = '';
  prixMax: number | null = null;
  sortBy = 'prixAsc';

  page = signal(0);
  pageSize = 6;

  sortedVehicules = computed(() => {
    const list = [...this.vehicules()];
    if (this.sortBy === 'prixAsc') list.sort((a, b) => a.prixJournalier - b.prixJournalier);
    else if (this.sortBy === 'prixDesc') list.sort((a, b) => b.prixJournalier - a.prixJournalier);
    else if (this.sortBy === 'anneeDesc') list.sort((a, b) => b.annee - a.annee);
    return list;
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.sortedVehicules().length / this.pageSize)));
  pagedVehicules = computed(() => {
    const start = this.page() * this.pageSize;
    return this.sortedVehicules().slice(start, start + this.pageSize);
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.error.set('');
    this.page.set(0);
    this.vehiculeService.getAll({
      categorie: this.categorie,
      carburant: this.carburant,
      statut: this.statut,
      prixMax: this.prixMax
    }).subscribe({
      next: data => this.vehicules.set(data),
      error: err => this.error.set(err.message)
    });
  }

  remove(v: Vehicule): void {
    if (!confirm(`Supprimer le véhicule ${v.marque} ${v.modele} (${v.immatriculation}) ?`)) return;
    this.vehiculeService.delete(v.id).subscribe({
      next: () => this.load(),
      error: err => this.error.set(err.message)
    });
  }
}
