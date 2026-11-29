import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular';

import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideIonicAngular()],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('se crea con todos los paquetes visibles', () => {
    expect(component).toBeTruthy();
    expect(component.filteredPackages().length).toBe(8);
  });

  it('filtra por prioridad y por código de seguimiento', () => {
    component.priorityFilter.set('CRITICAL');
    expect(component.filteredPackages().every((p) => p.priority === 'CRITICAL')).toBe(true);

    component.searchTerm.set('ltk-a7k2');
    expect(component.filteredPackages().map((p) => p.trackingCode)).toEqual(['LTK-A7K2-ES']);

    component.clearFilters();
    expect(component.filteredPackages().length).toBe(8);
  });
});
