import type React from 'react';
import { useLocation } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: React.ReactElement;
  disabled?: boolean;
}

// Hook personalizado para breadcrumbs dinámicos
export const useBreadcrumbs = () => {
  const location = useLocation();

  const setBreadcrumbs = (items: BreadcrumbItem[]) => {
    // Implementación futura para breadcrumbs dinámicos via context/store
    console.log('Dynamic breadcrumbs:', items);
  };

  const addBreadcrumb = (item: BreadcrumbItem) => {
    // Implementación futura para agregar breadcrumb dinámico
    console.log('Add breadcrumb:', item);
  };

  return {
    setBreadcrumbs,
    addBreadcrumb,
    currentPath: location.pathname,
  };
};
