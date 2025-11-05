import { Routes } from '@angular/router';
import { EstudianteCompont } from './components/estudiante/estudiante';
import { Home } from './components/home/home';
import { CarreraComponent } from './components/carrera/carrera';

export const routes: Routes = [
    {path:'',component:Home},
    {path:'estudiante',component:EstudianteComponent},
    {path:'carrera',component:CarreraComponent},
    {path:'**',redirectTo:''}
];
