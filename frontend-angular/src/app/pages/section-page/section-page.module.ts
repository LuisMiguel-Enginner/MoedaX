import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
<<<<<<< HEAD
import { FormsModule } from '@angular/forms';
=======
>>>>>>> c79e79ac751905b0d7a34eb9db957624da2f1534
import { RouterModule } from '@angular/router';
import { SectionPageComponent } from './section-page.component';
import { MaterialModule } from '../../shared/material.module';

@NgModule({
  declarations: [SectionPageComponent],
  imports: [
    CommonModule,
<<<<<<< HEAD
    FormsModule,
=======
>>>>>>> c79e79ac751905b0d7a34eb9db957624da2f1534
    MaterialModule,
    RouterModule.forChild([{ path: '', component: SectionPageComponent }]),
  ],
})
export class SectionPageModule {}
