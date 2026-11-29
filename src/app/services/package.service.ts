import { Injectable, computed, signal } from '@angular/core';
import {
  PackageStatus,
  TRACKING_CODE_PATTERN,
  WarehousePackage,
} from '../models/package.model';

/** Datos mock iniciales: congelados (Object.freeze) y validados con `satisfies` contra el modelo. */
const INITIAL_PACKAGES: readonly WarehousePackage[] = Object.freeze([
  {
    id: '3f6c2a1e-8b4d-4c7e-9a12-5d0e7f1b2c01',
    trackingCode: 'LTK-A7K2-ES',
    destinationHub: 'Madrid · Coslada',
    weightKg: 12.4,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:05:00'),
  },
  {
    id: '9b1e4d77-2c3a-4f58-8e6b-1a2b3c4d5e02',
    trackingCode: 'LTK-B3M9-ES',
    destinationHub: 'Barcelona · ZAL Port',
    weightKg: 3.8,
    priority: 'STANDARD',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-29T07:12:00'),
  },
  {
    id: 'c2d8f6a3-5e1b-47c9-b0d4-6f7a8b9c0d03',
    trackingCode: 'LTK-C5P1-ES',
    destinationHub: 'Valencia · Puerto',
    weightKg: 27.9,
    priority: 'LOW',
    status: 'REJECTED',
    timestamp: new Date('2026-11-29T07:20:00'),
  },
  {
    id: 'e4a9b0c1-7d2e-4a3f-8b5c-9d0e1f2a3b04',
    trackingCode: 'LTK-D8R4-ES',
    destinationHub: 'Sevilla · Majarabique',
    weightKg: 5.2,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:31:00'),
  },
  {
    id: 'f1b2c3d4-9e8f-4a7b-a6c5-d4e3f2a1b005',
    trackingCode: 'LTK-E2T6-ES',
    destinationHub: 'Zaragoza · PLAZA',
    weightKg: 18.0,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:44:00'),
  },
  {
    id: 'a0b1c2d3-4e5f-4061-8172-839405a6b706',
    trackingCode: 'LTK-F9W3-ES',
    destinationHub: 'Bilbao · Arasur',
    weightKg: 1.1,
    priority: 'LOW',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:58:00'),
  },
  {
    id: 'b7c8d9e0-1f2a-4b3c-9d4e-5f6a7b8c9d07',
    trackingCode: 'LTK-G4X8-ES',
    destinationHub: 'Madrid · Coslada',
    weightKg: 9.6,
    priority: 'STANDARD',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-29T08:03:00'),
  },
  {
    id: 'd5e6f7a8-b9c0-4d1e-8f2a-3b4c5d6e7f08',
    trackingCode: 'LTK-H6Z5-ES',
    destinationHub: 'Málaga · Guadalhorce',
    weightKg: 31.5,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T08:15:00'),
  },
] satisfies WarehousePackage[]);

/**
 * Servicio de datos (ViewModel compartido del patrón MVVM).
 *
 * Es la única fuente de verdad del estado de los paquetes. El estado vive en una
 * Signal privada y escribible; hacia fuera solo se expone una vista de solo lectura,
 * así ningún componente puede mutarlo saltándose la API del servicio.
 */
@Injectable({ providedIn: 'root' })
export class PackageService {
  private readonly _packages = signal<readonly WarehousePackage[]>(INITIAL_PACKAGES);

  /** Lista de paquetes (solo lectura). */
  readonly packages = this._packages.asReadonly();

  /** Recuento por estado, recalculado solo cuando cambia la lista. */
  readonly summary = computed(() => {
    const list = this._packages();
    return {
      total: list.length,
      inTransit: list.filter((p) => p.status === 'IN_TRANSIT').length,
      inspected: list.filter((p) => p.status === 'INSPECTED').length,
      rejected: list.filter((p) => p.status === 'REJECTED').length,
    };
  });

  /**
   * Cambia el estado de un paquete de forma inmutable (nuevo array y nuevo objeto),
   * lo que permite a Angular detectar el cambio por referencia.
   * @returns `true` si se aplicó el cambio; `false` si el id no existe o el estado ya era ese.
   */
  updateStatus(id: string, newStatus: PackageStatus): boolean {
    const current = this._packages().find((p) => p.id === id);
    if (!current || current.status === newStatus) {
      return false;
    }
    this._packages.update((list) =>
      list.map((p) => (p.id === id ? { ...p, status: newStatus } : p)),
    );
    return true;
  }

  /** Restaura los datos de demostración. */
  reset(): void {
    this._packages.set(INITIAL_PACKAGES);
  }

  /** Comprueba que un código cumpla el formato LTK-XXXX-ES. */
  static isValidTrackingCode(code: string): boolean {
    return TRACKING_CODE_PATTERN.test(code);
  }
}
