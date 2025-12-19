import { Component, OnInit, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectCard } from '../../layout/project-card/project-card';
import { trigger, transition, style, animate } from '@angular/animations';
import { AnimationService } from '../../core/services/animation.service';

interface HighlightProject {
  title: string;
  description: string;
  repoLink: string;
  liveLink?: string;
  year: number;
  roles: string[];
  technologies: string[];
}

interface ExperienceEntry {
  company: string;
  roles: string[]; // Raw role strings including title, dates, location
}

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, ProjectCard],
  templateUrl: './projects.html',
  styleUrls: ['./projects.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(8px)' }),
        animate(
          '320ms ease-out',
          style({ opacity: 1, transform: 'translateY(0)' }),
        ),
      ]),
    ]),
  ],
})
export class Projects implements OnInit, AfterViewInit {
  private readonly animationService = inject(AnimationService);
  // Exact Projects section populated from resume (dates included in description for clarity)
  highlightProjects: HighlightProject[] = [
    {
      title: 'Rules - OPENaaS',
      description:
        '2023 – Present: Rules module enabling policy creation & claim instantiation. Stack: Angular 18, NgRX, KendoUI, .NET Core REST API, ElasticSearch, Docker, AWS S3, SQL Server.',
      repoLink: '',
      year: 2023,
      roles: ['Lead Developer'],
      technologies: [
        'Angular 18',
        'NgRX',
        'KendoUI',
        '.NET Core REST API',
        'ElasticSearch',
        'Docker',
        'AWS S3',
        'SQL Server',
      ],
    },
    {
      title: 'Xuber Enterprise',
      description:
        '2021 – 2023: Insurance application (policy creation, premium processing, document generation) + customer implementations (Ascot, Apollo, Everest). Stack: Angular 12, XAML, C# .NET API, SQL Server, K2, Solar, LogiXML.',
      repoLink: '',
      year: 2021,
      roles: ['Product Developer'],
      technologies: [
        'Angular 12',
        'XAML',
        'C# .NET API',
        'SQL Server',
        'K2',
        'Solar',
        'LogiXML',
      ],
    },
    {
      title: 'Dashboard Reports',
      description:
        '2021 – 2023: Scalable ASP .NET report generation application integrated via iFrame for Apollo, Ascot, Everest.',
      repoLink: '',
      year: 2021,
      roles: ['Report Developer'],
      technologies: ['ASP .NET', 'iFrame'],
    },
    {
      title: 'Airmaster Enterprises Quotation CRM',
      description:
        '2018 – 2020: Contracts & quotes management system; CRM web app with real-time analytics, state tracking & data visualization (SSRS Report Viewer). Stack: Angular, C# REST API.',
      repoLink: '',
      year: 2018,
      roles: ['Full Stack Developer'],
      technologies: ['Angular', 'C# REST API', 'SSRS'],
    },
    {
      title: 'Airmaster Customer Portal Dashboard',
      description:
        '2019 – 2021: Customer service & self‑service portal with real-time analysis and enhanced database security. Stack: .NET C#, REST API, HTML/CSS, Angular, Telerik, Kendo, JavaScript, MS SQL Server, IIS.',
      repoLink: '',
      year: 2019,
      roles: ['Backend Developer'],
      technologies: [
        '.NET C#',
        'REST API',
        'HTML/CSS',
        'Angular',
        'Telerik',
        'Kendo',
        'JavaScript',
        'MS SQL Server',
        'IIS',
      ],
    },
    {
      title: 'NOTA',
      description:
        '2020 – 2021: Single Page App for customer engagement with personalized offers & real-time push notifications. Stack: .NET Core C#, REST API, HTML/CSS, Angular, JavaScript, MySQL.',
      repoLink: '',
      year: 2020,
      roles: ['Frontend Developer'],
      technologies: [
        '.NET Core C#',
        'REST API',
        'HTML/CSS',
        'Angular',
        'JavaScript',
        'MySQL',
      ],
    },
  ];
  projectYears: number[] = [];
  selectedProjectYear: number | null = null;
  private extractProjectYears(): void {
    const yearSet = new Set<number>();
    this.highlightProjects.forEach((p) => yearSet.add(p.year));
    this.projectYears = Array.from(yearSet).sort((a, b) => b - a);
  }
  selectProjectYear(year: number | null): void {
    this.selectedProjectYear = year;
  }
  get filteredHighlightProjects(): HighlightProject[] {
    if (!this.selectedProjectYear) return this.highlightProjects;
    return this.highlightProjects.filter(
      (p) => p.year === this.selectedProjectYear,
    );
  }

  // Structured experience timeline for card rendering
  experiences: ExperienceEntry[] = [
    {
      company: 'DXC Technology',
      roles: [
        'Senior Analyst II Software Engineering (Oct 2023 – Present, Noida)',
        'Professional 2 Product Developer (Apr 2023 – Oct 2023, Noida)',
        'Professional 1 Product Developer (Apr 2021 – Apr 2023, Gurugram)',
      ],
    },
    {
      company: 'Eudemonic Technologies Pvt. Ltd.',
      roles: [
        'Senior Software Engineer (Feb 2020 – Apr 2021, Gurugram)',
        'Senior Software Engineer (Apr 2019 – Apr 2020, Gurugram)',
        'Software Engineer (Apr 2018 – Apr 2019, Gurgaon)',
      ],
    },
    {
      company: 'MyMind Infotech',
      roles: ['Software Engineer (Jan 2018 – Apr 2018, Noida)'],
    },
    {
      company: 'Neufango Labs Pvt. Ltd.',
      roles: ['Software Engineer (Nov 2016 – Dec 2017, Noida)'],
    },
    {
      company: 'CETPA Infotech Pvt. Ltd.',
      roles: ['Software Trainee (Jul 2016 – Dec 2016, Noida)'],
    },
    {
      company: 'Aciron Consulting, LLC',
      roles: ['Software Engineer Intern (Oct 2015 – Dec 2015, Noida)'],
    },
    {
      company: 'CMC LTD',
      roles: ['Trainee (May 2015 – Oct 2015, Noida)'],
    },
  ];

  years: number[] = [];
  selectedYear: number | null = null; // null = all years
  expandedCompanies = new Set<string>();

  ngOnInit(): void {
    this.extractYears();
    this.extractProjectYears();
  }

  ngAfterViewInit(): void {
    // Stagger timeline item reveals using motion-based animations
    setTimeout(() => {
      const timeline = Array.from(
        document.querySelectorAll('.timeline-item-card'),
      ) as HTMLElement[];
      if (timeline.length) {
        this.animationService.staggerWithMotion(
          timeline,
          { opacity: [0, 1], y: [12, 0] },
          { duration: 0.48, easing: 'ease-out' },
          70,
        );
      }

      // Project cards (child components) — animate host elements
      const projects = Array.from(
        document.querySelectorAll('.project-cards-grid > app-project-card'),
      ) as HTMLElement[];
      if (projects.length) {
        this.animationService.staggerWithMotion(
          projects,
          { opacity: [0, 1], y: [18, 0] },
          { duration: 0.52, easing: 'ease-out' },
          90,
        );
      }
    }, 30);
  }

  private extractYears(): void {
    const yearSet = new Set<number>();
    const yearRegex = /(20\d{2})/g;
    this.experiences.forEach((exp) => {
      exp.roles.forEach((role) => {
        const matches = role.match(yearRegex);
        matches?.forEach((y) => yearSet.add(parseInt(y, 10)));
      });
    });
    this.years = Array.from(yearSet).sort((a, b) => b - a); // Descending
  }

  selectYear(year: number | null): void {
    this.selectedYear = year;
  }

  toggleCompany(company: string): void {
    if (this.expandedCompanies.has(company)) {
      this.expandedCompanies.delete(company);
    } else {
      this.expandedCompanies.add(company);
    }
  }

  isExpanded(company: string): boolean {
    return this.expandedCompanies.has(company);
  }

  filteredRoles(exp: ExperienceEntry): string[] {
    if (!this.selectedYear) return exp.roles;
    const yearStr = this.selectedYear.toString();
    return exp.roles.filter((r) => r.includes(yearStr));
  }

  visibleRoles(exp: ExperienceEntry): string[] {
    const roles = this.filteredRoles(exp);
    if (this.isExpanded(exp.company) || roles.length <= 2) return roles;
    return roles.slice(0, 2);
  }

  showToggle(exp: ExperienceEntry): boolean {
    return this.filteredRoles(exp).length > 2;
  }

  getBadges(role: string): string[] {
    const badges: string[] = [];
    const pushUnique = (b: string) => {
      if (!badges.includes(b)) badges.push(b);
    };
    const lower = role.toLowerCase();
    if (lower.includes('senior analyst')) {
      pushUnique('Senior');
      pushUnique('Analyst');
    }
    if (lower.includes('analyst') && !lower.includes('senior analyst'))
      pushUnique('Analyst');
    if (lower.includes('professional')) pushUnique('Professional');
    if (lower.includes('product developer')) {
      pushUnique('Product');
      pushUnique('Developer');
    }
    if (lower.includes('software engineer')) {
      pushUnique('Software');
      pushUnique('Engineer');
    }
    if (lower.includes('intern')) pushUnique('Intern');
    if (lower.includes('trainee')) pushUnique('Trainee');
    if (lower.includes('technology')) pushUnique('Technology');
    return badges;
  }
}
