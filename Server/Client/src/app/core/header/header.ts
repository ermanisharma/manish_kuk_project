import { Component, inject, HostListener } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { SearchComponent } from '../search/search.component';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class Header {
  private dialog = inject(MatDialog);

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    // Cmd+K (Mac) or Ctrl+K (Windows/Linux) to open search
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault();
      this.openSearch();
    }
  }

  openSearch() {
    // Check if search dialog is already open
    const openDialogs = this.dialog.openDialogs;
    const searchDialogOpen = openDialogs.some(dialog => 
      dialog.componentInstance instanceof SearchComponent
    );
    
    if (!searchDialogOpen) {
      const isMobile = window.innerWidth <= 768;
      const config: any = {
        panelClass: 'search-dialog',
        disableClose: false,
        autoFocus: true,
        restoreFocus: true,
        position: isMobile ? undefined : { top: '10vh', left: '50%' }
      };

      // Only constrain width on desktop; allow CSS left/right margins on mobile
      if (!isMobile) {
        config.width = '600px';
        config.maxWidth = '600px';
      }

      this.dialog.open(SearchComponent, config);
    }
  }
}
