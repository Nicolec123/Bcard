import { Search } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Search size={40} strokeWidth={1.5} />
      </div>
      <h2 className="empty-state__title">Nenhum filtro aplicado</h2>
      <p className="empty-state__text">
        Use os filtros acima e clique em <strong>Buscar</strong> para consultar
        registros de pré-cadastro.
      </p>
    </div>
  );
}
