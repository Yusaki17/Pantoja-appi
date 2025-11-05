import { Component, OnInit, ViewChild, ElementRef, inject } from '@angular/core';
import { Header } from "../header/header";
import { Carrera } from '../../models/carrera';
import { CarreraService } from '../../services/carrera';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-carrera',
  standalone: true,
  imports: [Header, CommonModule, ReactiveFormsModule],
  templateUrl: './carrera.html',
  styleUrl: './carrera.css',
})
export class CarreraComponent implements OnInit {
  private fb = inject(FormBuilder);
  
  carreras: Carrera[] = [];  // ← Cambio: categorias → carreras
  tituloModal = "Nueva Carrera";
  
  form = this.fb.group({
    codigo: ['', [Validators.required, Validators.minLength(2)]],  // ← Agregado campo codigo
    nombre: ['', [Validators.required, Validators.minLength(3)]]
  });
  
  @ViewChild('modal') modalRef!: ElementRef<HTMLDivElement>;
  private bsModal: any;
  editId: number | null = null;
  
  constructor(private carreraService: CarreraService) {}
  
  ngOnInit(): void {
    this.listar();
  }
  
  listar() {
    this.carreraService.getAll().subscribe(response => {
      this.carreras = response;  // ← Corregido: reponse → response, carrera → carreras
    });
  }
  
  abrirEditar(carrera: Carrera) {  // ← Cambio: cat → carrera
    this.tituloModal = 'Editar Carrera';
    this.editId = carrera.id!;
    this.form.patchValue({
      codigo: carrera.codigo,
      nombre: carrera.nombre
    });
    this.showModal();
  }
  
  eliminar(id: number) {
    if (confirm('¿Eliminar Carrera?')) {  // ← Cambio: Categoría → Carrera
      this.carreraService.delete(id).subscribe(() => this.listar());
    }
  }
  
  guardar() {
    if (this.form.invalid) return;
    
    const dto: Carrera = {  // ← Cambio: Categoria → Carrera
      id: this.editId || undefined,
      codigo: this.form.value.codigo!,  // ← Agregado campo codigo
      nombre: this.form.value.nombre!
    };
    
    const obs = this.editId 
      ? this.carreraService.update(this.editId, dto)  // ← Cambio: categoriaService → carreraService
      : this.carreraService.create(dto);
    
    obs.subscribe({
      next: _ => {
        this.hideModal();
        this.listar();
      },
      error: (error) => {
        console.error('Error al guardar:', error);
        alert('Error al guardar la carrera');
      }
    });
  }
  
  abrirNuevo() {
    this.tituloModal = "Nueva Carrera";  // ← Cambio: Categoría → Carrera
    this.editId = null;
    this.form.reset({ codigo: '', nombre: '' });  // ← Agregado codigo
    this.showModal();
  }
  
  private showModal() {
    const m = this.modalRef.nativeElement;
    // @ts-ignore – Bootstrap global (bundle script en angular.json)
    this.bsModal = new bootstrap.Modal(m);
    this.bsModal.show();
  }
  
  private hideModal() {
    if (this.bsModal) {  // ← Corregido: this,this.bsModal → this.bsModal
      this.bsModal.hide();
    }
  }
}
