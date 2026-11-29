/**
 * Modelo de dominio de LogiTrack Express.
 *
 * Capa "Model" del patrón MVVM: solo tipos, sin lógica ni dependencias de Angular,
 * de modo que cualquier capa (servicio, página o componente) puede importarlo
 * sin acoplarse a nada más.
 */

/** Prioridad de manipulación en la cinta transportadora. */
export type PackagePriority = 'CRITICAL' | 'STANDARD' | 'LOW';

/** Estado del paquete dentro del flujo de inspección. */
export type PackageStatus = 'IN_TRANSIT' | 'INSPECTED' | 'REJECTED';

/** Paquete que llega al almacén para su inspección y clasificación. */
export interface WarehousePackage {
  /** Identificador único (UUID v4). */
  readonly id: string;
  /** Código de seguimiento con formato LTK-XXXX-ES. */
  readonly trackingCode: string;
  /** Centro logístico (hub) de destino. */
  readonly destinationHub: string;
  /** Peso en kilogramos. */
  readonly weightKg: number;
  readonly priority: PackagePriority;
  readonly status: PackageStatus;
  /** Momento de entrada en la cinta. */
  readonly timestamp: Date;
}

/** Carga útil que emite el componente hijo al pedir un cambio de estado. */
export interface PackageStatusChange {
  readonly id: string;
  readonly newStatus: PackageStatus;
}

/** Filtro de prioridad de la barra superior ('ALL' = sin filtrar). */
export type PriorityFilter = PackagePriority | 'ALL';

/** Expresión regular del formato de código de seguimiento LTK-XXXX-ES. */
export const TRACKING_CODE_PATTERN = /^LTK-[A-Z0-9]{4}-ES$/;

/** Textos en castellano para la interfaz (evita lógica de presentación en la plantilla). */
export const PRIORITY_LABELS: Readonly<Record<PackagePriority, string>> = {
  CRITICAL: 'Crítica',
  STANDARD: 'Estándar',
  LOW: 'Baja',
};

export const STATUS_LABELS: Readonly<Record<PackageStatus, string>> = {
  IN_TRANSIT: 'En tránsito',
  INSPECTED: 'Inspeccionado',
  REJECTED: 'Rechazado',
};
