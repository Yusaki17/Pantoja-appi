import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { Header } from "../header/header";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Estudiante } from '../../models/estudiante';
import { Carrera } from '../../models/carrera';
import { EstudianteService } from '../../services/estudiante';
import { CarreraService } from '../../services/carrera';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-estudiante',
  standalone: true,
  imports: [Header, CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './estudiante.html',
  styleUrls: ['./estudiante.css']  // ✅ corregido: "styleUrls" (plural)
})
export class EstudianteComponent {
  private fb = inject(FormBuilder);
  private service = inject(EstudianteService);
  private carreraService = inject(CarreraService);

  estudiantes: Estudiante[] = [];
  carreras: Carrera[] = [];
  tituloModal = 'Nuevo estudiante';
  editId: number | null = null;

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    apellido: ['', [Validators.required, Validators.minLength(3)]],
    fechaNacimiento: ['', [Validators.required]],
    carreraId: [null as number | null, [Validators.required]]
  });

  @ViewChild('modal') modalRef!: ElementRef<HTMLDivElement>;
  private bsModal: any;

  ngOnInit() {
    this.listar();
    this.carreraService.getAll().subscribe(x => (this.carreras = x));
  }

  listar() {
    this.service.getAll().subscribe(x => (this.estudiantes = x));
  }

  abrirNuevo() {
    this.tituloModal = 'Nuevo estudiante';
    this.editId = null;
    this.form.reset({
      nombre: '',
      apellido: '',
      fechaNacimiento: '',
      carreraId: null
    });
    this.showModal();
  }

  abrirEditar(e: Estudiante) {
    this.tituloModal = 'Editar estudiante';
    this.editId = e.id ?? null;
    this.form.patchValue({
      nombre: e.nombre ?? '',
      apellido: e.apellido ?? '',
      fechaNacimiento: e.fechaNacimiento ?? '',
      carreraId: e.carreraId ?? null
    });
    this.showModal();
  }

  eliminar(id: number) {
    if (confirm('¿Eliminar estudiante?')) {
      this.service.delete(id).subscribe(() => this.listar());
    }
  }

  guardar() {
    if (this.form.invalid) return;

    const v = this.form.value;
    const dto: Estudiante = {
      id: this.editId ?? undefined,
      nombre: v.nombre!,
      apellido: v.apellido!,
      fecha_nacimiento: v.fecha_nacimiento!,
      carreraId: v.carreraId!
    };

    const obs = this.editId
      ? this.service.update(this.editId, dto)
      : this.service.create(dto);

    obs.subscribe({
      next: _ => {
        this.hideModal();
        this.listar();
      }
    });
  }

  getNombreCarrera(carreraId?: number): string {
    const carrera = this.carreras.find(c => c.id === carreraId);
    return carrera?.nombre || 'Sin carrera';
  }

  private showModal() {
    // @ts-ignore
    this.bsModal = new bootstrap.Modal(this.modalRef.nativeElement);
    this.bsModal.show();
  }

  private hideModal() {
    if (this.bsModal) {
      this.bsModal.hide();
    }
  }
}
