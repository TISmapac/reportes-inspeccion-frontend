export interface Reporte {
  id: number;
  contrato: number | string;
  folio: number | string;
  // Fecha en formato ISO (yyyy-MM-dd) que devuelve el backend
  fecha_reporte: string;
  fecha_realizacion: string;
  // Fechas crudas (datetime) por si se necesitan
  fecha_reporte2?: string;
  fecha_realizacion2?: string;
  campo_aux1?: string;
  descripcion?: string;
  reporte_tipo_id?: number;
  reporte_tipo?: string;
  estatus_id?: number;
  estatus?: string;
  // Trazabilidad: capturista que creó el reporte
  elaborated_by?: number | null;
  capturista?: string | null;
  // Solo presentes en el detalle (joins con inspectores)
  inspector_id?: number;
  inspector?: string;
}

export interface Pagination {
  currentPage: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
}

export interface ReportesPage {
  data: Reporte[];
  pagination: Pagination;
}
