import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

@Injectable({ providedIn: 'root' })
export class ExportService {
  /**
   * Genera y descarga un .xlsx con una hoja de Detalle (1 fila por reporte)
   * y hojas de resumen (por capturista, tipo, mes, colonia e inspector).
   */
  exportarReportes(rows: any[], desde: string, hasta: string): void {
    const wb = XLSX.utils.book_new();

    // --- Hoja Detalle ---
    const detalle = rows.map((r) => ({
      Contrato: r.contrato,
      Folio: r.folio,
      Tipo: r.reporte_tipo,
      Estatus: r.estatus,
      'Fecha reporte': r.fecha_reporte,
      'Fecha realización': r.fecha_realizacion,
      Colonia: r.colonia ?? '',
      Capturista: r.capturista ?? 'Sin asignar',
      Inspectores: r.inspectores ?? '',
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(detalle), 'Detalle');

    // --- Resúmenes ---
    XLSX.utils.book_append_sheet(
      wb,
      this.resumen(rows, (r) => r.capturista ?? 'Sin asignar', 'Capturista'),
      'Por capturista'
    );
    XLSX.utils.book_append_sheet(
      wb,
      this.resumen(rows, (r) => r.reporte_tipo ?? 'Sin tipo', 'Tipo de reporte'),
      'Por tipo'
    );
    XLSX.utils.book_append_sheet(
      wb,
      this.resumen(rows, (r) => (r.fecha_reporte ?? '').substring(0, 7), 'Mes'),
      'Por mes'
    );
    XLSX.utils.book_append_sheet(
      wb,
      this.resumen(rows, (r) => r.colonia ?? 'Sin colonia', 'Colonia'),
      'Por colonia'
    );
    XLSX.utils.book_append_sheet(wb, this.resumenInspectores(rows), 'Por inspector');

    XLSX.writeFile(wb, `reportes_${desde}_a_${hasta}.xlsx`);
  }

  /** Cuenta ocurrencias por una clave y devuelve una hoja ordenada desc */
  private resumen(rows: any[], keyFn: (r: any) => string, etiqueta: string): XLSX.WorkSheet {
    const conteo = new Map<string, number>();
    for (const r of rows) {
      const k = keyFn(r) || '(vacío)';
      conteo.set(k, (conteo.get(k) ?? 0) + 1);
    }
    const data = [...conteo.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => ({ [etiqueta]: k, Reportes: v }));
    return XLSX.utils.json_to_sheet(data);
  }

  /** Un reporte puede tener varios inspectores (cadena separada por ' | ') */
  private resumenInspectores(rows: any[]): XLSX.WorkSheet {
    const conteo = new Map<string, number>();
    for (const r of rows) {
      const lista = (r.inspectores ?? '')
        .split('|')
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 0);
      for (const insp of lista) {
        conteo.set(insp, (conteo.get(insp) ?? 0) + 1);
      }
    }
    const data = [...conteo.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => ({ Inspector: k, 'Reportes atendidos': v }));
    return XLSX.utils.json_to_sheet(data);
  }
}
