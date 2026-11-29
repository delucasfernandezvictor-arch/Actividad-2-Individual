import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular';

import { PackageStatusChange, WarehousePackage } from '../../models/package.model';
import { PackageCardComponent } from './package-card.component';

const PKG: WarehousePackage = {
  id: '11111111-2222-4333-8444-555555555555',
  trackingCode: 'LTK-TEST-ES',
  destinationHub: 'Madrid · Coslada',
  weightKg: 4.5,
  priority: 'CRITICAL',
  status: 'IN_TRANSIT',
  timestamp: new Date('2026-11-29T08:00:00'),
};

describe('PackageCardComponent', () => {
  let fixture: ComponentFixture<PackageCardComponent>;
  let component: PackageCardComponent;
  let emitted: PackageStatusChange[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PackageCardComponent],
      providers: [provideIonicAngular()],
    }).compileComponents();

    fixture = TestBed.createComponent(PackageCardComponent);
    fixture.componentRef.setInput('pkg', PKG);
    component = fixture.componentInstance;
    emitted = [];
    component.statusChange.subscribe((e) => emitted.push(e));
    fixture.detectChanges();
  });

  it('pinta el código de seguimiento y las etiquetas en castellano', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('LTK-TEST-ES');
    expect(component.statusLabel()).toBe('En tránsito');
    expect(component.priorityLabel()).toBe('Crítica');
  });

  it('emite INSPECTED y REJECTED con el id del paquete', () => {
    component.markInspected();
    component.markRejected();
    expect(emitted).toEqual([
      { id: PKG.id, newStatus: 'INSPECTED' },
      { id: PKG.id, newStatus: 'REJECTED' },
    ]);
  });

  it('emite IN_TRANSIT como alternativa accesible al gesto de deslizar', () => {
    fixture.componentRef.setInput('pkg', { ...PKG, status: 'REJECTED' });
    component.markInTransit();
    expect(emitted).toEqual([{ id: PKG.id, newStatus: 'IN_TRANSIT' }]);
  });

  it('no emite si el paquete ya tiene ese estado', () => {
    fixture.componentRef.setInput('pkg', { ...PKG, status: 'INSPECTED' });
    component.markInspected();
    expect(emitted).toEqual([]);
  });
});
