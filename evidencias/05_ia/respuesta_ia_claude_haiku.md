Te proporciono el código del componente con filtrado reactivo usando RxJS:

## TypeScript (home.component.ts)

```typescript
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, takeUntil } from 'rxjs/operators';
import { PackageService } from '../services/package.service';

export interface WarehousePackage {
  id: string;
  trackingCode: string;
  destinationHub: string;
  weightKg: number;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_transit' | 'delivered';
  timestamp: Date;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomePage implements OnInit, OnDestroy {
  packages: WarehousePackage[] = [];
  filteredPackages: WarehousePackage[] = [];
  isLoading = false;
  
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(private packageService: PackageService) {}

  ngOnInit(): void {
    this.loadAllPackages();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearch(): void {
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((searchTerm) => {
          this.isLoading = true;
          return this.packageService.getPackages();
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (packages) => {
          const searchTerm = this.getLastSearchTerm();
          this.filteredPackages = this.filterByTrackingCode(packages, searchTerm);
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error loading packages:', err);
          this.isLoading = false;
        }
      });
  }

  private loadAllPackages(): void {
    this.packageService.getPackages()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (packages) => {
          this.packages = packages;
          this.filteredPackages = packages;
        },
        error: (err) => console.error('Error loading packages:', err)
      });
  }

  onSearchChange(event: any): void {
    const searchTerm = event.detail.value || '';
    this.searchSubject.next(searchTerm);
  }

  private getLastSearchTerm(): string {
    let lastTerm = '';
    this.searchSubject.pipe(takeUntil(this.destroy$)).subscribe(
      term => lastTerm = term
    );
    return lastTerm;
  }

  private filterByTrackingCode(packages: WarehousePackage[], searchTerm: string): WarehousePackage[] {
    if (!searchTerm) return packages;
    return packages.filter(pkg =>
      pkg.trackingCode.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }
}
```

## HTML (home.component.html)

```html
<ion-header [translucent]="true">
  <ion-toolbar>
    <ion-title>Paquetes de Almacén</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
  <ion-searchbar
    placeholder="Buscar por código de seguimiento..."
    (ionInput)="onSearchChange($event)"
    debounce="300"
  ></ion-searchbar>

  <ion-loading
    [isOpen]="isLoading"
    message="Buscando paquetes..."
  ></ion-loading>

  <ion-list *ngIf="filteredPackages.length > 0">
    <ion-item *ngFor="let pkg of filteredPackages">
      <ion-label>
        <h2>{{ pkg.trackingCode }}</h2>
        <p>Destino: {{ pkg.destinationHub }}</p>
        <p>Peso: {{ pkg.weightKg }} kg | Prioridad: {{ pkg.priority }}</p>
      </ion-label>
      <ion-badge slot="end" [color]="getBadgeColor(pkg.status)">
        {{ pkg.status }}
      </ion-badge>
    </ion-item>
  </ion-list>

  <ion-text *ngIf="filteredPackages.length === 0 && !isLoading" class="ion-padding ion-text-center">
    <p>No se encontraron paquetes</p>
  </ion-text>
</ion-content>
```

## Método auxiliar para el color del badge

```typescript
getBadgeColor(status: string): string {
  const colorMap: { [key: string]: string } = {
    'pending': 'warning',
    'in_transit': 'primary',
    'delivered': 'success'
  };
  return colorMap[status] || 'medium';
}
```

**Cómo funciona:**
- **debounceTime(300)**: espera 300ms después de que el usuario deja de escribir
- **distinctUntilChanged()**: evita búsquedas duplicadas con el mismo término
- **switchMap()**: cancela búsquedas anteriores y ejecuta la nueva
- **takeUntil(destroy$)**: se desuscribe automáticamente al destruir el componente
- El filtrado por `trackingCode` es case-insensitive

Asegúrate de que `PackageService.getPackages()` devuelve un `Observable<WarehousePackage[]>`.