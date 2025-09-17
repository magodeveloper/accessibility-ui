// Tipos base alineados con las entidades del backend REAL

export interface BaseEntity {
  id: number;
  createdAt: string; // ISO string - camelCase como backend
  updatedAt: string; // ISO string - camelCase como backend
}

// Tipo para entidades que pueden tener fechas de creación automática
export interface TimestampedEntity extends BaseEntity {
  // Heredamos las propiedades base, sin agregar nada adicional aquí
}

// Para DTOs que pueden omitir campos del backend
export interface CreateEntityDTO {
  // Los DTOs de creación generalmente no incluyen id, created_at, updated_at
  // Estas se definen específicamente en cada tipo
}

export interface UpdateEntityDTO {
  // Los DTOs de actualización son parciales y no incluyen created_at
  updated_at?: string;
}

// Interfaz base para respuestas de la API
export interface BaseResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
}
