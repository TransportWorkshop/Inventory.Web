const labels: Record<string, string> = {
  Administrator: 'Administrador',
  Manager: 'Gerente',
  StoreKeeper: 'Encargado de pañol',
  WorkshopChief: 'Jefe de taller',
  Mechanic: 'Mecánico',
  User: 'Consulta',
}

export function roleLabel(name: string): string {
  return labels[name] ?? name
}
