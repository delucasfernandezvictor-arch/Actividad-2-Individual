import { Component, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonList,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowUndoOutline, cubeOutline, refreshOutline } from 'ionicons/icons';

import { PackageCardComponent } from '../components/package-card/package-card.component';
import {
  PRIORITY_LABELS,
  PackagePriority,
  PackageStatus,
  PackageStatusChange,
  PriorityFilter,
  STATUS_LABELS,
  WarehousePackage,
} from '../models/package.model';
import { PackageService } from '../services/package.service';

const TOAST_COLOR: Readonly<Record<PackageStatus, string>> = {
  IN_TRANSIT: 'primary',
  INSPECTED: 'success',
  REJECTED: 'danger',
};

/**
 * Página contenedora (smart component / ViewModel de la vista).
 * Orquesta el estado: lee del servicio, aplica filtros y traduce los eventos
 * del componente hijo en operaciones del servicio.
 */
@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonSearchbar,
    IonContent,
    IonList,
    IonItemSliding,
    IonItem,
    IonItemOptions,
    IonItemOption,
    PackageCardComponent,
  ],
})
export class HomePage {
  private readonly packageService = inject(PackageService);
  private readonly toastCtrl = inject(ToastController);

  /** Opciones del selector de prioridad (iteradas con @for en la plantilla). */
  readonly priorityOptions: readonly { value: PriorityFilter; label: string }[] = [
    { value: 'ALL', label: 'Todas' },
    ...(Object.keys(PRIORITY_LABELS) as PackagePriority[]).map((p) => ({
      value: p,
      label: PRIORITY_LABELS[p],
    })),
  ];

  /** Estado local de la vista. */
  readonly searchTerm = signal('');
  readonly priorityFilter = signal<PriorityFilter>('ALL');

  readonly summary = this.packageService.summary;

  /** Lista derivada: se recalcula sola cuando cambia cualquiera de sus Signals. */
  readonly filteredPackages = computed<readonly WarehousePackage[]>(() => {
    const term = this.searchTerm().trim().toUpperCase();
    const priority = this.priorityFilter();
    return this.packageService
      .packages()
      .filter((p) => priority === 'ALL' || p.priority === priority)
      .filter((p) => term === '' || p.trackingCode.includes(term));
  });

  readonly hasActiveFilters = computed(
    () => this.searchTerm().trim() !== '' || this.priorityFilter() !== 'ALL',
  );

  constructor() {
    addIcons({ arrowUndoOutline, cubeOutline, refreshOutline });
  }

  onSearch(value: string | null | undefined): void {
    this.searchTerm.set(value ?? '');
  }

  onPriorityChange(value: PriorityFilter): void {
    this.priorityFilter.set(value);
  }

  /** Solo limpia filtros: nunca toca el estado de los paquetes. */
  clearFilters(): void {
    this.searchTerm.set('');
    this.priorityFilter.set('ALL');
  }

  /** Respuesta al @Output del componente hijo (y a la opción deslizante). */
  async onStatusChange(change: PackageStatusChange, sliding?: IonItemSliding): Promise<void> {
    await sliding?.close();
    const pkg = this.packageService.packages().find((p) => p.id === change.id);
    if (!pkg || !this.packageService.updateStatus(change.id, change.newStatus)) {
      return;
    }
    const toast = await this.toastCtrl.create({
      message: `${pkg.trackingCode}: ${STATUS_LABELS[change.newStatus]}`,
      duration: 1800,
      position: 'bottom',
      color: TOAST_COLOR[change.newStatus],
    });
    await toast.present();
  }

  resetDemo(): void {
    this.packageService.reset();
  }
}
