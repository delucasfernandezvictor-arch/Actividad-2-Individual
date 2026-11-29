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

  getBadgeColor(status: string): string {
    const colorMap: { [key: string]: string } = {
      'pending': 'warning',
      'in_transit': 'primary',
      'delivered': 'success'
    };
    return colorMap[status] || 'medium';
  }
}
