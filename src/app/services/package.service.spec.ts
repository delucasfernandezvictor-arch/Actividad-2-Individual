import { TestBed } from '@angular/core/testing';

import { PackageService } from './package.service';

describe('PackageService', () => {
  let service: PackageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PackageService);
  });

  it('expone datos iniciales con códigos LTK-XXXX-ES válidos', () => {
    const list = service.packages();
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((p) => PackageService.isValidTrackingCode(p.trackingCode))).toBe(true);
  });

  it('actualiza el estado de forma inmutable', () => {
    const before = service.packages();
    const target = before.find((p) => p.status === 'IN_TRANSIT');
    expect(target).toBeDefined();
    if (!target) return;

    expect(service.updateStatus(target.id, 'INSPECTED')).toBe(true);

    const after = service.packages();
    expect(after).not.toBe(before);
    expect(after.find((p) => p.id === target.id)?.status).toBe('INSPECTED');
    expect(target.status).toBe('IN_TRANSIT');
  });

  it('ignora ids inexistentes y cambios al mismo estado', () => {
    const inspected = service.packages().find((p) => p.status === 'INSPECTED');
    expect(inspected).toBeDefined();
    if (!inspected) return;
    expect(service.updateStatus('no-existe', 'REJECTED')).toBe(false);
    expect(service.updateStatus(inspected.id, 'INSPECTED')).toBe(false);
  });

  it('recalcula el resumen y permite restaurar la demo', () => {
    const transit = service.summary().inTransit;
    const target = service.packages().find((p) => p.status === 'IN_TRANSIT');
    if (!target) throw new Error('sin paquetes en tránsito');
    service.updateStatus(target.id, 'REJECTED');
    expect(service.summary().inTransit).toBe(transit - 1);
    service.reset();
    expect(service.summary().inTransit).toBe(transit);
  });
});
