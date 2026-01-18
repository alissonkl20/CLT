import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { escalasApi } from '../api/escalas';
import { horasExtrasApi } from '../api/horasExtras';
import { registrosPontoApi } from '../api/registrosPonto';
import { Calendar, Clock, DollarSign, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const { user, isAdmin } = useAuthStore();
  const [stats, setStats] = useState({
    escalasHoje: 0,
    horasExtrasPendentes: 0,
    horasExtrasMes: 0,
    horasTrabalhadasMes: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const hoje = format(new Date(), 'yyyy-MM-dd');
      const inicioMes = format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd');
      const fimMes = format(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0), 'yyyy-MM-dd');

      const [escalasRes, horasExtrasRes, registrosRes] = await Promise.all([
        escalasApi.getByPeriodo(hoje, hoje),
        horasExtrasApi.getByPeriodo(inicioMes, fimMes),
        registrosPontoApi.getByPeriodo(inicioMes, fimMes),
      ]);

      const escalasHoje = escalasRes.escalas.filter(
        (e) => e.funcionario_id === user?.id || isAdmin()
      ).length;

      const horasExtrasPendentes = horasExtrasRes.horasExtras.filter(
        (h) => h.status === 'pendente' && (h.funcionario_id === user?.id || isAdmin())
      ).length;

      const horasExtrasMes = horasExtrasRes.horasExtras
        .filter((h) => h.funcionario_id === user?.id || isAdmin())
        .reduce((acc, h) => acc + h.horas, 0);

      const horasTrabalhadasMes = registrosRes.registrosPonto
        .filter((r) => r.funcionario_id === user?.id || isAdmin())
        .reduce((acc, r) => acc + (r.horas_trabalhadas || 0), 0);

      setStats({
        escalasHoje,
        horasExtrasPendentes,
        horasExtrasMes,
        horasTrabalhadasMes,
      });
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  const horasExtrasMes = stats.horasExtrasMes ? Number(stats.horasExtrasMes).toFixed(2) : '0.00';

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Escalas Hoje</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.escalasHoje}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-6 w-6 text-yellow-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Horas Extras Pendentes</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.horasExtrasPendentes}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-6 w-6 text-green-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Horas Extras do Mês</dt>
                  <dd className="text-lg font-medium text-gray-900">{horasExtrasMes}h</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DollarSign className="h-6 w-6 text-blue-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Horas Trabalhadas (Mês)</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.horasTrabalhadasMes.toFixed(1)}h</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

