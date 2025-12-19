import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';

import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;
  let mockDialog: jasmine.SpyObj<MatDialog>;

  beforeEach(async () => {
    mockDialog = jasmine.createSpyObj('MatDialog', ['open'], { openDialogs: [] });

    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideZonelessChangeDetection(),
        { provide: MatDialog, useValue: mockDialog },
        provideRouter([])
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open search dialog', () => {
    component.openSearch();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should handle keyboard shortcut', () => {
    spyOn(component, 'openSearch');
    const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true });
    component.onKeyDown(event);
    expect(component.openSearch).toHaveBeenCalled();
  });
});

