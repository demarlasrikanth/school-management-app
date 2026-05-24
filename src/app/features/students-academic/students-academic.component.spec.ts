import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentsAcademicComponent } from './students-academic.component';

describe('StudentsAcademicComponent', () => {
  let component: StudentsAcademicComponent;
  let fixture: ComponentFixture<StudentsAcademicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentsAcademicComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentsAcademicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
