import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { horasExtrasApi, HoraExtra } from '../api/horasExtras';
import { format } from 'date-fns';
import { Plus, Check, X } from 'lucide-react';

export default function HorasExtras({ viewOnly }: { viewOnly?: boolean }) {
  const { isAdmin } = useAuthStore();
  const [horasExtras, setHorasExtras] = useState<HoraExtra[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await horasExtrasApi.getAll();
      setHorasExtras(res.horasExtras);
    } catch (error) {
      console.error('Erro ao carregar horas extras:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string, status: 'aprovada' | 'recusada') => {
    try {
      await horasExtrasApi.approve(id, status);
      loadData();
    } catch (error) {
      alert('Erro ao aprovar/rejeitar hora extra');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aprovada':
        return 'bg-green-100 text-green-800';
      case 'recusada':
        return 'bg-red-100 text-red-800';
      case 'paga':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Horas Extras</h1>
        {!viewOnly && (
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Solicitar Hora Extra
          </button>
        )}
      </div>

      {viewOnly && (
        <p className="text-gray-500 text-center py-4">Visualização apenas.</p>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {horasExtras.map((horaExtra) => (
            <li key={horaExtra.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {horaExtra.funcionario_nome || 'Funcionário'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(horaExtra.data), 'dd/MM/yyyy')} • {horaExtra.horas}h • {horaExtra.tipo}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{horaExtra.motivo}</p>
                    {horaExtra.valor && typeof horaExtra.valor === 'number' ? (
                      <p className="text-sm text-gray-600 mt-1">Valor: R$ {horaExtra.valor.toFixed(2)}</p>
                    ) : (
                      <p className="text-sm text-gray-600 mt-1">Valor: Não disponível</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(horaExtra.status)}`}>
                      {horaExtra.status}
                    </span>
                    {isAdmin() && horaExtra.status === 'pendente' && (
                      <>
                        <button
                          onClick={() => handleApprove(horaExtra.id, 'aprovada')}
                          className="text-green-600 hover:text-green-800"
                          title="Aprovar"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleApprove(horaExtra.id, 'recusada')}
                          className="text-red-600 hover:text-red-800"
                          title="Rejeitar"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {!viewOnly && showModal && (
        <HoraExtraModal
          onClose={() => setShowModal(false)}
          onSave={() => {
            setShowModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}

function HoraExtraModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    data: format(new Date(), 'yyyy-MM-dd'),
    horas: 1,
    tipo: 'diurna' as 'diurna' | 'noturna' | 'feriado',
    motivo: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await horasExtrasApi.create(formData);
      onSave();
    } catch (error) {
      alert('Erro ao criar solicitação de hora extra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed z-10 inset-0 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Solicitar Hora Extra</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Data</label>
                  <input
                    type="date"
                    required
                    value={formData.data}
                    onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Horas</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    required
                    value={formData.horas}
                    onChange={(e) => setFormData({ ...formData, horas: parseFloat(e.target.value) })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tipo</label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value as any })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary"
                  >
                    <option value="diurna">Diurna</option>
                    <option value="noturna">Noturna</option>
                    <option value="feriado">Feriado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Motivo</label>
                  <textarea
                    required
                    minLength={10}
                    value={formData.motivo}
                    onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary"
                  />
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary/90 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Solicitar'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

