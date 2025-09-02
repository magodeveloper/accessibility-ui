// Tipos base alineados con las entidades del backend

export interface BaseEntity {
  id: number;
  created_at: string; // ISO string
  updated_at: string; // ISO string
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
