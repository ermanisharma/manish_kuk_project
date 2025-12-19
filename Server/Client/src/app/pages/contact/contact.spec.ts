import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { provideZonelessChangeDetection } from '@angular/core';
import { of } from 'rxjs';
import { ContactService } from './contact.service';
import { AnimationService } from '../../core/services/animation.service';

import { Contact } from './contact';

describe('Contact', () => {
  let component: Contact;
  let fixture: ComponentFixture<Contact>;
  let mockContactService: jasmine.SpyObj<ContactService>;
  let mockAnimationService: jasmine.SpyObj<AnimationService>;

  beforeEach(async () => {
    mockContactService = jasmine.createSpyObj('ContactService', ['sendMessage']);
    mockAnimationService = jasmine.createSpyObj('AnimationService', ['animateOnScrollWithMotion', 'staggerWithMotion']);
    mockAnimationService.animateOnScrollWithMotion.and.returnValue(of(true));

    await TestBed.configureTestingModule({
      imports: [Contact, ReactiveFormsModule],
      providers: [
        provideZonelessChangeDetection(),
        { provide: ContactService, useValue: mockContactService },
        { provide: AnimationService, useValue: mockAnimationService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Contact);
    component = fixture.componentInstance;
    component.ngOnInit();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form', () => {
    expect(component.contactForm).toBeDefined();
    expect(component.contactForm.get('name')).toBeTruthy();
    expect(component.contactForm.get('email')).toBeTruthy();
  });

  it('should not submit invalid form', () => {
    component.onSubmit();
    expect(mockContactService.sendMessage).not.toHaveBeenCalled();
  });

  it('should submit valid form', () => {
    mockContactService.sendMessage.and.returnValue(of({ success: true }));
    
    component.contactForm.patchValue({
      name: 'John Doe',
      email: 'test@example.com',
      subject: 'Test Subject',
      message: 'This is a valid test message with enough characters'
    });
    
    component.onSubmit();
    expect(mockContactService.sendMessage).toHaveBeenCalled();
  });
});

