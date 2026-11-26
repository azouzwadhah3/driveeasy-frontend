import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LocationService } from '../../core/services/location.service';
import { LocationItem, Statistiques } from '../../core/models/driveeasy.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="editorial-header">
      <span class="eyebrow">DriveEasy Fleet Intelligence • Live</span>
      <div class="header-row">
        <h1>Orchestration de parc &amp; <span class="accent-text">mobilité temps réel.</span></h1>
        <a routerLink="/locations/new" class="btn btn-primary">+ Nouvelle location</a>
      </div>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    <div class="bento-grid">
      <!-- Bento 1 (8 cols): Atmospheric Photography & 3D Glass Visual Hero -->
      <section class="card bento-hero">
        <div class="hero-bg"></div>
        <div class="hero-scrim"></div>
        <div class="hero-content">
          <div class="hero-copy">
            <span class="pill-tag">Parc Automobile</span>
            <h2>Pilotage unifié via Spring Cloud Gateway</h2>
            <p>Suivi instantané des départs, retours et taux d'occupation de l'agence.</p>
            <div class="hero-actions">
              <a routerLink="/vehicules" class="btn btn-primary btn-sm">Explorer le parc</a>
              <a routerLink="/locations" class="btn btn-secondary btn-sm">Gérer les locations</a>
            </div>
          </div>

          <!-- 3D Glass Visual Orb / Prism -->
          <div class="glass-3d-widget">
            <div class="glass-orb"></div>
            <div class="glass-card-3d">
              <small>Taux d'occupation</small>
              <strong>{{ stats()?.tauxOccupation ?? 0 }}%</strong>
              <span class="sub">{{ stats()?.vehiculesLoues ?? 0 }} / {{ stats()?.totalVehicules ?? 0 }} en circulation</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Bento 2 (4 cols): High-Contrast Editorial KPI Stack -->
      <section class="bento-kpi-stack">
        <div class="card kpi-tile">
          <span class="kpi-label">Chiffre d'affaires du mois</span>
          <strong class="kpi-num">{{ (stats()?.chiffreAffairesMois ?? 0) | number:'1.2-2' }} <small>DT</small></strong>
          <span class="kpi-foot">Cumulé : {{ (stats()?.chiffreAffairesTotal ?? 0) | number:'1.2-2' }} DT</span>
        </div>
        <div class="kpi-split">
          <div class="card kpi-tile compact">
            <span class="kpi-label">Disponibles</span>
            <strong class="kpi-num emerald">{{ stats()?.vehiculesDisponibles ?? 0 }}</strong>
            <span class="kpi-foot">Prêts au départ</span>
          </div>
          <div class="card kpi-tile compact">
            <span class="kpi-label">Maintenance</span>
            <strong class="kpi-num amber">{{ stats()?.vehiculesMaintenance ?? 0 }}</strong>
            <span class="kpi-foot">En atelier</span>
          </div>
        </div>
      </section>

      <!-- Bento 3 (5 cols): Minimalist Wireframe UI Mockup -->
      <section class="card bento-wireframe">
        <div class="wire-head">
          <span class="pill-tag">Architecture Live</span>
          <span class="wire-dots"><i></i><i></i><i></i></span>
        </div>
        <h3>Flux Microservices &amp; Gateway</h3>
        <div class="wireframe-canvas">
          <div class="wire-node active">
            <span class="node-dot"></span>
            <div>
              <strong>API Gateway</strong>
              <small>localhost:8080 • lb://</small>
            </div>
            <span class="wire-chip">200 OK</span>
          </div>
          <div class="wire-connector"></div>
          <div class="wire-row">
            <div class="wire-mini">
              <span>vehicule-service</span>
              <small>:8081</small>
            </div>
            <div class="wire-mini">
              <span>client-service</span>
              <small>:8082</small>
            </div>
            <div class="wire-mini highlight">
              <span>location-service</span>
              <small>:8083</small>
            </div>
          </div>
          <div class="wire-skeleton">
            <div class="skel-bar w80"></div>
            <div class="skel-bar w55"></div>
          </div>
        </div>
      </section>

      <!-- Bento 4 (7 cols): Fleet Distribution & Top Vehicles -->
      <section class="card bento-analytics">
        <div class="analytics-cols">
          <div>
            <h3>Répartition du parc</h3>
            <div class="bar-group">
              <div class="bar-row">
                <span>Disponibles ({{ stats()?.vehiculesDisponibles ?? 0 }})</span>
                <div class="track">
                  <div class="fill bg-success" [style.width.%]="percent(stats()?.vehiculesDisponibles ?? 0, stats()?.totalVehicules ?? 1)"></div>
                </div>
              </div>
              <div class="bar-row">
                <span>Loués ({{ stats()?.vehiculesLoues ?? 0 }})</span>
                <div class="track">
                  <div class="fill bg-primary" [style.width.%]="percent(stats()?.vehiculesLoues ?? 0, stats()?.totalVehicules ?? 1)"></div>
                </div>
              </div>
              <div class="bar-row">
                <span>Maintenance ({{ stats()?.vehiculesMaintenance ?? 0 }})</span>
                <div class="track">
                  <div class="fill bg-warning" [style.width.%]="percent(stats()?.vehiculesMaintenance ?? 0, stats()?.totalVehicules ?? 1)"></div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3>Top véhicules loués</h3>
            @if (!stats()?.topVehicules?.length) {
              <p class="muted">Aucune donnée disponible.</p>
            } @else {
              <div class="bar-group">
                @for (v of stats()!.topVehicules; track v.vehiculeId) {
                  <div class="bar-row">
                    <span>{{ v.label || ('Véhicule #' + v.vehiculeId) }} ({{ v.nbLocations }})</span>
                    <div class="track">
                      <div class="fill bg-orange" [style.width.%]="percent(v.nbLocations, stats()?.totalLocations || 1)"></div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Bento 5 (12 cols): Active Locations -->
      <section class="card bento-full">
        <div class="section-head">
          <div>
            <h3>Locations en cours</h3>
            <p class="muted" style="margin: 0.15rem 0 0; font-size: 0.82rem;">Contrats actifs nécessitant un suivi de retour</p>
          </div>
          <a routerLink="/locations" class="btn btn-secondary btn-sm">Voir toutes les locations</a>
        </div>
        @if (activeLocations().length === 0) {
          <p class="muted">Aucune location en cours actuellement.</p>
        } @else {
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Client</th>
                  <th>Véhicule</th>
                  <th>Début</th>
                  <th>Fin prévue</th>
                  <th>Montant</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (loc of activeLocations(); track loc.id) {
                  <tr>
                    <td>#{{ loc.id }}</td>
                    <td><a [routerLink]="['/clients', loc.clientId]" class="link">Client #{{ loc.clientId }}</a></td>
                    <td>Véhicule #{{ loc.vehiculeId }}</td>
                    <td>{{ loc.dateDebut }}</td>
                    <td>{{ loc.dateFinPrevue }}</td>
                    <td><strong>{{ loc.montantTotal | number:'1.2-2' }} DT</strong></td>
                    <td>
                      <a [routerLink]="['/locations', loc.id, 'retour']" class="btn btn-warning btn-sm">Enregistrer retour</a>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    .editorial-header {
      margin-bottom: 1.5rem;
      .eyebrow {
        display: inline-block;
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        color: #fb923c;
        margin-bottom: 0.45rem;
      }
      .header-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 1rem;
        flex-wrap: wrap;
      }
      h1 {
        margin: 0;
        font-size: clamp(1.7rem, 2.8vw, 2.45rem);
        font-weight: 800;
        line-height: 1.1;
        letter-spacing: -0.035em;
        color: #ffffff;
        max-width: 720px;
      }
      .accent-text {
        background: linear-gradient(135deg, #ffffff 0%, #fdba74 55%, #f97316 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
    }

    .bento-grid {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      gap: 1.15rem;
    }

    .bento-hero {
      grid-column: span 8;
      position: relative;
      overflow: hidden;
      min-height: 245px;
      display: flex;
      align-items: stretch;
      padding: 1.65rem;
    }
    .hero-bg {
      position: absolute;
      inset: 0;
      background-image: url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80');
      background-size: cover;
      background-position: center;
      filter: brightness(0.45) contrast(1.15) saturate(0.85);
      transform: scale(1.03);
    }
    .hero-scrim {
      position: absolute;
      inset: 0;
      background:
        linear-gradient(95deg, rgba(9, 9, 11, 0.94) 15%, rgba(9, 9, 11, 0.58) 65%, rgba(249, 115, 22, 0.16) 100%),
        radial-gradient(circle at 85% 20%, rgba(249, 115, 22, 0.25), transparent 55%);
    }
    .hero-content {
      position: relative;
      z-index: 1;
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.5rem;
      flex-wrap: wrap;
    }
    .hero-copy {
      max-width: 420px;
      h2 { margin: 0.6rem 0 0.45rem; font-size: 1.35rem; font-weight: 700; line-height: 1.25; }
      p { margin: 0 0 1.1rem; font-size: 0.88rem; color: #d4d4d8; line-height: 1.5; }
    }
    .hero-actions { display: flex; gap: 0.6rem; flex-wrap: wrap; }

    .pill-tag {
      display: inline-block;
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 0.22rem 0.6rem;
      border-radius: 999px;
      background: rgba(249, 115, 22, 0.15);
      border: 1px solid rgba(249, 115, 22, 0.35);
      color: #fdba74;
    }

    /* 3D Glass Visual */
    .glass-3d-widget {
      position: relative;
      width: 195px;
      height: 150px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .glass-orb {
      position: absolute;
      width: 110px;
      height: 110px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, #fdba74, #f97316 55%, #7c2d12 100%);
      filter: blur(18px);
      opacity: 0.55;
      transform: translate(18px, -16px);
    }
    .glass-card-3d {
      position: relative;
      width: 100%;
      padding: 1.1rem;
      border-radius: 16px;
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.03));
      backdrop-filter: blur(18px) saturate(160%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 18px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.3);
      transform: perspective(700px) rotateY(-8deg) rotateX(4deg);
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      small { font-size: 0.72rem; color: #e4e4e7; text-transform: uppercase; letter-spacing: 0.06em; }
      strong { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 2rem; font-weight: 800; color: #fff; line-height: 1.1; }
      .sub { font-size: 0.75rem; color: #fdba74; }
    }

    .bento-kpi-stack {
      grid-column: span 4;
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }
    .kpi-split { display: grid; grid-template-columns: 1fr 1fr; gap: 1.15rem; flex: 1; }
    .kpi-tile {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0.35rem;
      .kpi-label { font-size: 0.78rem; color: var(--muted); font-weight: 600; }
      .kpi-num {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 1.75rem;
        font-weight: 800;
        color: #fff;
        letter-spacing: -0.03em;
        small { font-size: 0.9rem; font-weight: 600; color: #fb923c; }
        &.emerald { color: #34d399; }
        &.amber { color: #fbbf24; }
      }
      .kpi-foot { font-size: 0.76rem; color: var(--muted); }
    }

    /* Minimalist Wireframe UI Mockup */
    .bento-wireframe { grid-column: span 5; }
    .wire-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; }
    .wire-dots { display: flex; gap: 5px;
      i { width: 7px; height: 7px; border-radius: 50%; background: rgba(255, 255, 255, 0.16); display: block; }
    }
    .bento-wireframe h3 { margin: 0 0 0.85rem; font-size: 1.05rem; }
    .wireframe-canvas {
      border: 1px dashed rgba(255, 255, 255, 0.14);
      border-radius: 12px;
      padding: 0.9rem;
      background: rgba(9, 9, 11, 0.55);
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
    }
    .wire-node {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      padding: 0.55rem 0.75rem;
      border-radius: 9px;
      border: 1px solid rgba(249, 115, 22, 0.35);
      background: rgba(249, 115, 22, 0.08);
      strong { display: block; font-size: 0.82rem; }
      small { font-size: 0.7rem; color: var(--muted); }
      .node-dot { width: 8px; height: 8px; border-radius: 50%; background: #f97316; box-shadow: 0 0 8px #f97316; }
      .wire-chip { margin-left: auto; font-size: 0.68rem; font-weight: 700; color: #34d399; background: rgba(16, 185, 129, 0.12); padding: 0.15rem 0.45rem; border-radius: 6px; }
    }
    .wire-connector { width: 1px; height: 12px; background: rgba(255, 255, 255, 0.2); margin: 0 auto; }
    .wire-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.45rem; }
    .wire-mini {
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      padding: 0.45rem;
      text-align: center;
      background: rgba(255, 255, 255, 0.02);
      span { display: block; font-size: 0.68rem; font-weight: 600; color: #d4d4d8; }
      small { font-size: 0.66rem; color: var(--muted); }
      &.highlight { border-color: rgba(249, 115, 22, 0.4); color: #fdba74; }
    }
    .wire-skeleton { display: flex; flex-direction: column; gap: 0.35rem; padding-top: 0.25rem; }
    .skel-bar { height: 6px; border-radius: 999px; background: rgba(255, 255, 255, 0.06);
      &.w80 { width: 80%; }
      &.w55 { width: 55%; }
    }

    .bento-analytics { grid-column: span 7; }
    .analytics-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .bento-analytics h3 { margin: 0 0 1rem; font-size: 1.02rem; }
    .bar-group { display: flex; flex-direction: column; gap: 0.85rem; }
    .bar-row { display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.83rem; color: var(--text-secondary); }
    .track { height: 9px; background: #27272a; border-radius: 999px; overflow: hidden; }
    .fill { height: 100%; border-radius: 999px; transition: width 0.4s ease; }
    .bg-success { background: var(--success); }
    .bg-primary { background: var(--primary); }
    .bg-warning { background: var(--warning); }
    .bg-orange { background: linear-gradient(90deg, #f97316, #fb923c); }

    .bento-full { grid-column: span 12; }
    .section-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; h3 { margin: 0; } }
    .link { color: var(--primary); font-weight: 600; }
    .muted { color: var(--muted); font-size: 0.9rem; }

    @media (max-width: 1080px) {
      .bento-hero, .bento-kpi-stack, .bento-wireframe, .bento-analytics { grid-column: span 12; }
    }
    @media (max-width: 680px) {
      .analytics-cols { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private readonly locationService = inject(LocationService);

  stats = signal<Statistiques | null>(null);
  activeLocations = signal<LocationItem[]>([]);
  error = signal('');

  ngOnInit(): void {
    this.locationService.getStatistiques().subscribe({
      next: data => this.stats.set(data),
      error: err => this.error.set(err.message)
    });
    this.locationService.getAll({ statut: 'EN_COURS', page: 0, size: 10 }).subscribe({
      next: page => this.activeLocations.set(page.content),
      error: err => this.error.set(err.message)
    });
  }

  percent(part: number, total: number): number {
    if (!total) return 0;
    return Math.min(100, Math.round((part / total) * 100));
  }
}
