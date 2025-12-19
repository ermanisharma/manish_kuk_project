import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SEOService } from './seo.service';

describe('SEOService', () => {
  let service: SEOService;
  let titleService: jasmine.SpyObj<Title>;
  let metaService: jasmine.SpyObj<Meta>;

  beforeEach(() => {
    const titleSpy = jasmine.createSpyObj('Title', ['setTitle']);
    const metaSpy = jasmine.createSpyObj('Meta', ['updateTag', 'removeTag']);

    TestBed.configureTestingModule({
       providers: [
        provideZonelessChangeDetection(),
        SEOService,
        { provide: Title, useValue: titleSpy },
        { provide: Meta, useValue: metaSpy }
      ]
    });
    
    service = TestBed.inject(SEOService);
    titleService = TestBed.inject(Title) as jasmine.SpyObj<Title>;
    metaService = TestBed.inject(Meta) as jasmine.SpyObj<Meta>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should update SEO with title and description', () => {
    const seoData = {
      title: 'Test Title',
      description: 'Test Description'
    };

    service.updateSEO(seoData);

    expect(titleService.setTitle).toHaveBeenCalledWith('Test Title');
    expect(metaService.updateTag).toHaveBeenCalledWith({ name: 'description', content: 'Test Description' });
  });

  it('should update SEO with keywords', () => {
    const seoData = {
      title: 'Test Title',
      keywords: 'test,angular'
    };

    service.updateSEO(seoData);

    expect(metaService.updateTag).toHaveBeenCalledWith({ name: 'keywords', content: 'test,angular' });
  });
});

