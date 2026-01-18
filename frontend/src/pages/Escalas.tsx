import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { escalasApi, Escala } from '../api/escalas';
import { usuariosApi } from '../api/usuarios';
import { format } from 'date-fns';
import { Plus, Edit, Trash2 } from 'lucide-react';

const Escalas = ({ viewOnly }: { viewOnly?: boolean }) => {
  const { isAdmin } = useAuthStore();
  const [escalas, setEscalas] = useState<Escala[]>([]);
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEscala, setEditingEscala] = useState<Escala | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [escalasRes, usuariosRes] = await Promise.all([
        escalasApi.getAll(),
        isAdmin() ? usuariosApi.getAll() : Promise.resolve({ usuarios: [] }),
      ]);
      setEscalas(escalasRes.escalas);
      setUsuarios(usuariosRes.usuarios || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja deletar esta escala?')) return;
    try {
      await escalasApi.delete(id);
      loadData();
    } catch (error) {
      alert('Erro ao deletar escala');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Escalas</h1>
        {isAdmin() && !viewOnly && (
          <button
            onClick={() => {
              setEditingEscala(null);
              setShowModal(true);
            }}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Escala
          </button>
        )}
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {escalas.map((escala) => (
            <li key={escala.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {escala.funcionario_nome || 'Funcionário'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(escala.data), 'dd/MM/yyyy')} - {escala.horario_inicio} às {escala.horario_fim}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {escala.local && `${escala.local} • `}
                        {escala.tipo === 'extra' ? 'Hora Extra' : 'Normal'} • {escala.status}
                      </p>
                    </div>
                  </div>
                  {isAdmin() && !viewOnly && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setEditingEscala(escala);
                          setShowModal(true);
                        }}
                        className="text-primary hover:text-primary/80"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(escala.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {showModal && isAdmin() && (
        <EscalaModal
          escala={editingEscala}
          usuarios={usuarios}
          onClose={() => {
            setShowModal(false);
            setEditingEscala(null);
          }}
          onSave={() => {
            setShowModal(false);
            setEditingEscala(null);
            loadData();
          }}
        />
      )}
    </div>
  );
};

function EscalaModal({
  escala,
  usuarios,
  onClose,
  onSave,
}: {
  escala: Escala | null;
  usuarios: any[];
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    funcionario_id: escala?.funcionario_id || '',
    data: escala?.data || format(new Date(), 'yyyy-MM-dd'),
    horario_inicio: escala?.horario_inicio || '08:00',
    horario_fim: escala?.horario_fim || '17:00',
    tipo: escala?.tipo || 'normal',
    local: escala?.local || '',
    atividade: escala?.atividade || '',
    status: escala?.status || 'pendente',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (escala) {
        await escalasApi.update(escala.id, formData);
      } else {
        await escalasApi.create(formData);
      }
      onSave();
    } catch (error) {
      alert('Erro ao salvar escala');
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
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                {escala ? 'Editar Escala' : 'Nova Escala'}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Funcionário</label>
                  <select
                    required
                    value={formData.funcionario_id}
                    onChange={(e) => setFormData({ ...formData, funcionario_id: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary"
                  >
                    <option value="">Selecione...</option>
                    {usuarios.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.nome}
                      </option>
                    ))}
                  </select>
                </div>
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
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Início</label>
                    <input
                      type="time"
                      required
                      value={formData.horario_inicio}
                      onChange={(e) => setFormData({ ...formData, horario_inicio: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Fim</label>
                    <input
                      type="time"
                      required
                      value={formData.horario_fim}
                      onChange={(e) => setFormData({ ...formData, horario_fim: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tipo</label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value as any })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary"
                  >
                    <option value="normal">Normal</option>
                    <option value="extra">Extra</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Local</label>
                  <input
                    type="text"
                    value={formData.local}
                    onChange={(e) => setFormData({ ...formData, local: e.target.value })}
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
                {loading ? 'Salvando...' : 'Salvar'}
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

export default Escalas;

