import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';
import { AccessService } from '../../core/services/access.service';



@Component({
  selector: 'app-side-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule, MatIconModule],
  templateUrl: './side-nav.component.html',
  styleUrl: './side-nav.component.scss',
})
export class SideNavComponent implements OnInit {
  @Input() isCollapsed: boolean = false;
  @Output() toggleSidebar: EventEmitter<void> = new EventEmitter<void>();

  sections: any[] = [];
  roleName: string = '';
  sidebar_menu: any;

constructor(private apiService:ApiService,private router:Router,private access:AccessService){}

  ngOnInit() {
    this.get_sideMenu()
  }

  toggleSection(section: any) {
    section.isOpen = !section.isOpen;
  }

  toggle() {
    this.toggleSidebar.emit();
  }
  get_sideMenu() {
    const user_info=this.apiService.get_userdata()
    this.apiService.get(environment.roles_service, 'sidebar',user_info.role_id).subscribe({
      next: (res: any) => {
        this.sidebar_menu = res.data;
        this.access.setMenu(res.data);
        this.roleName=res.data.role
      },
      error: (err) => {
        console.error('Fetch failed', err);
      },
      complete: () => {
        // Removed the '()' before '=>'
        console.log('Menu loading complete');
      },
    });
  }
  logout() {
    this.access.clear();
    this.router.navigate(['/login'])
  }
}
