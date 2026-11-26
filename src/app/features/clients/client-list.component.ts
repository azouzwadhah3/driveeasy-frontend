import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientService } from '../../core/services/client.service';
import { Client } from '../../core/models/driveeasy.models';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1>Clients</h1>
        <p>Gestion de la clientèle, fidélité et validité des permis de conduire</p>
      </div>
      <button class="btn btn-primary" (click)="showForm.set(!showForm())">
        {{ showForm() ? 'Fermer le formulaire' : '+ Nouveau client' }}
      </button>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    @if (showForm()) {
      <form [formGroup]="form" (ngSubmit)="createClient()" class="card" style="margin-bottom: 1.25rem;">
        <h3>Ajouter un client</h3>
        <div class="form-grid">
          <div class="form-group"><label>CIN *</label><input formControlName="cin"></div>
          <div class="form-group"><label>Nom *</label><input formControlName="nom"></div>
          <div class="form-group"><label>Prénom *</label><input formControlName="prenom"></div>
          <div class="form-group"><label>Date de naissance *</label><input type="date" formControlName="dateNaissance"></div>
          <div class="form-group"><label>Email *</label><input type="email" formControlName="email"></div>
          <div class="form-group"><label>Téléphone *</label><input formControlName="telephone"></div>
          <div class="form-group"><label>Adresse *</label><input formControlName="adresse"></div>
          <div class="form-group"><label>N° Permis *</label><input formControlName="numeroPermis"></div>
          <div class="form-group"><label>Expiration permis *</label><input type="date" formControlName="dateExpirationPermis"></div>
        </div>
        <button type="submit" class="btn btn-primary" style="margin-top: 1rem;" [disabled]="form.invalid">Enregistrer</button>
      </form>
    }

    <div class="card" style="margin-bottom: 1rem;">
      <div class="form-group" style="max-width: 400px;">
        <label>Rechercher (Nom, CIN, Email)</label>
        <input [(ngModel)]="search" (ngModelChange)="load()" placeholder="Tapez un nom, CIN ou email...">
      </div>
    </div>

    <div class="card table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Client</th>
            <th>CIN</th>
            <th>Email / Téléphone</th>
            <th>Permis</th>
            <th>Catégorie</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (c of pagedClients(); track c.id) {
            <tr>
              <td>
                <a [routerLink]="['/clients', c.id]" class="link"><strong>{{ c.prenom }} {{ c.nom }}</strong></a>
              </td>
              <td>{{ c.cin }}</td>
              <td>{{ c.email }}<br><small class="muted">{{ c.telephone }}</small></td>
              <td>
                {{ c.numeroPermis }}
                @if (isExpired(c.dateExpirationPermis)) {
                  <div><span class="badge badge-danger">Permis expiré ({{ c.dateExpirationPermis }})</span></div>
                } @else {
                  <div><small class="muted">Expire le {{ c.dateExpirationPermis }}</small></div>
                }
              </td>
              <td>
                <span class="badge"
                  [class.badge-vip]="c.categorieClient === 'VIP'"
                  [class.badge-fidele]="c.categorieClient === 'FIDELE'"
                  [class.badge-neutral]="c.categorieClient === 'STANDARD'">
                  {{ c.categorieClient }}
                </span>
              </td>
              <td>
                <a [routerLink]="['/clients', c.id]" class="btn btn-secondary btn-sm">Fiche</a>
                <button class="btn btn-danger btn-sm" style="margin-left: 0.4rem;" (click)="remove(c)">Supprimer</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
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
    .link { color: var(--primary); }
    .muted { color: var(--muted); }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1rem; }
  `]
})
export class ClientListComponent implements OnInit {
  private readonly clientService = inject(ClientService);
  private readonly fb = inject(FormBuilder);

  clients = signal<Client[]>([]);
  showForm = signal(false);
  error = signal('');
  search = '';
  page = signal(0);
  pageSize = 6;

  totalPages = computed(() => Math.max(1, Math.ceil(this.clients().length / this.pageSize)));
  pagedClients = computed(() => {
    const start = this.page() * this.pageSize;
    return this.clients().slice(start, start + this.pageSize);
  });

  form = this.fb.nonNullable.group({
    cin: ['', Validators.required],
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    dateNaissance: ['1995-01-01', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telephone: ['', Validators.required],
    adresse: ['', Validators.required],
    numeroPermis: ['', Validators.required],
    dateExpirationPermis: ['2029-12-31', Validators.required]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.page.set(0);
    this.clientService.getAll(this.search).subscribe({
      next: data => this.clients.set(data),
      error: err => this.error.set(err.message)
    });
  }

  isExpired(dateStr: string): boolean {
    return new Date(dateStr) < new Date(new Date().toDateString());
  }

  createClient(): void {
    if (this.form.invalid) return;
    this.error.set('');
    this.clientService.create({
      ...this.form.getRawValue(),
      categorieClient: 'STANDARD'
    }).subscribe({
      next: () => {
        this.showForm.set(false);
        this.form.reset({ dateNaissance: '1995-01-01', dateExpirationPermis: '2029-12-31' });
        this.load();
      },
      error: err => this.error.set(err.message)
    });
  }

  remove(c: Client): void {
    if (!confirm(`Supprimer le client ${c.prenom} ${c.nom} ?`)) return;
    this.clientService.delete(c.id).subscribe({
      next: () => this.load(),
      error: err => this.error.set(err.message)
    });
  }
}
