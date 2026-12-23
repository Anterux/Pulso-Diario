// Adaptador de Huawei Health (Sección 2.A) — FASE 5, aún NO integrado.
//
// Realidad técnica (importante): el Huawei Watch GT 5/GT 6 NO expone sus
// datos a apps de terceros directamente. La vía oficial es Huawei Health Kit:
//   1. Registrarse como desarrollador en Huawei Developer / AppGallery Connect.
//   2. Crear la app, habilitar "Health Kit" y pedir los scopes (actividad,
//      sueño, FC, VO2 max...) — algunos scopes sensibles requieren revisión.
//   3. OAuth 2.0: el client-secret NUNCA va en la app móvil (se vería en el
//      bundle); debe vivir en un backend propio que intercambie/renueve tokens.
//   4. Con el access_token, consultar los endpoints REST de Health Kit por
//      rango de fechas y mapearlos a Entrenamiento / SaludRecuperacion.
//
// Hasta tener cuenta de desarrollador, la app funciona 100% manual/demo.
// Este adaptador deja el contrato listo y la UI muestra el estado honesto.

export interface HuaweiSyncResult {
  estado: 'no_configurado' | 'desconectado' | 'sincronizado';
  mensaje: string;
  entrenamientosNuevos: number;
}

export interface HuaweiAdapter {
  estado(): Promise<HuaweiSyncResult>;
  sincronizar(): Promise<HuaweiSyncResult>;
}

class MockHuaweiAdapter implements HuaweiAdapter {
  async estado(): Promise<HuaweiSyncResult> {
    return {
      estado: 'no_configurado',
      mensaje:
        'Huawei Health aún no está vinculado. En la v1 se registran los datos a mano o con datos demo; la conexión real (Health Kit) llega en la Fase 5 con tu cuenta de desarrollador de Huawei.',
      entrenamientosNuevos: 0,
    };
  }

  async sincronizar(): Promise<HuaweiSyncResult> {
    // TODO(Fase 5): flujo OAuth + fetch a Health Kit. Nunca loguear tokens.
    return this.estado();
  }
}

export const huawei: HuaweiAdapter = new MockHuaweiAdapter();
