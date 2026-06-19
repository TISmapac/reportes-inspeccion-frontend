export interface Inspector {
  id: number;
  nombre: string;
}

export interface TipoReporte {
  id: number;
  nombre: string;
}

export interface ReporteStatus {
  id: number;
  nombre: string;
}

export interface Foto {
  id: number;
  reporte_id: number;
  url_photo: string;
  public_id: string;
  folio?: number;
}

export interface UsuarioIntranet {
  email: string;
  nombre: string;
  token: string;
  role: string;
}
