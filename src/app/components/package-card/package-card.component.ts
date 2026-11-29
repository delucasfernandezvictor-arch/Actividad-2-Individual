import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Output, computed, input } from '@angular/core';
import { IonBadge, IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowUndoOutline, checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';

import {
  PRIORITY_LABELS,
  PackageStatus,
  PackageStatusChange,
  STATUS_LABELS,
  WarehousePackage,
} from '../../models/package.model';

/**
 * Componente presentacional (dumb component) de un paquete.
 *
 * - No inyecta ningún servicio: recibe los datos por `input()` y comunica la
 *   intención del usuario hacia arriba con `@Output()`. Así es reutilizable en
 *   cualquier pantalla y testeable de forma aislada.
 * - No modifica el paquete recibido; es el padre quien decide qué hacer con el evento.
 */
@Component({
  selector: 'app-package-card',
  templateUrl: './package-card.component.html',
  styleUrls: ['./package-card.component.scss'],
  imports: [IonBadge, IonButton, IonIcon, DatePipe, DecimalPipe],
})
export class PackageCardComponent {
  /** Paquete a representar (Signal input obligatorio). */
  readonly pkg = input.required<WarehousePackage>();

  /** Petición de cambio de estado hacia el componente padre. */
  @Output() readonly statusChange = new EventEmitter<PackageStatusChange>();

  readonly statusLabel = computed(() => STATUS_LABELS[this.pkg().status]);
  readonly priorityLabel = computed(() => PRIORITY_LABELS[this.pkg().priority]);
  /** Clase CSS derivada del estado (status-in_transit, status-inspected...). */
  readonly statusClass = computed(() => `status-${this.pkg().status.toLowerCase()}`);
  readonly priorityClass = computed(() => `priority-${this.pkg().priority.toLowerCase()}`);
  readonly isInTransit = computed(() => this.pkg().status === 'IN_TRANSIT');
  readonly isInspected = computed(() => this.pkg().status === 'INSPECTED');
  readonly isRejected = computed(() => this.pkg().status === 'REJECTED');

  constructor() {
    addIcons({ arrowUndoOutline, checkmarkCircleOutline, closeCircleOutline });
  }

  markInspected(): void {
    this.emit('INSPECTED');
  }

  markRejected(): void {
    this.emit('REJECTED');
  }

  /** Alternativa con un solo toque al gesto de deslizar (WCAG 2.5.1). */
  markInTransit(): void {
    this.emit('IN_TRANSIT');
  }

  private emit(newStatus: PackageStatus): void {
    if (this.pkg().status !== newStatus) {
      this.statusChange.emit({ id: this.pkg().id, newStatus });
    }
  }
}
