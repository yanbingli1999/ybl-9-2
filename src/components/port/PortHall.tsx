import { RefreshCw, Package, Scale, Users } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import CommissionCard from './CommissionCard';
import NegotiationModal from './NegotiationModal';
import { PERSONALITY_LABELS } from '../../utils/gameLogic';

const PortHall = () => {
  const { commissions, generateDailyCommissions, warehouse, goodsList, player, showNegotiation } = useGameStore();
  
  const availableCommissions = commissions.filter(c => !c.isAccepted && !c.isCompleted);
  const acceptedCommissions = commissions.filter(c => c.isAccepted && !c.isCompleted);
  const completedCommissions = commissions.filter(c => c.isCompleted);
  
  const usedSpace = warehouse.usedSpace;
  const totalCapacity = warehouse.capacity;
  const usagePercent = (usedSpace / totalCapacity) * 100;

  const personalitySummary = () => {
    const counts: Record<string, number> = {};
    availableCommissions.forEach(c => {
      if (c.merchant) {
        const label = PERSONALITY_LABELS[c.merchant.personality];
        counts[label] = (counts[label] || 0) + 1;
      }
    });
    return Object.entries(counts);
  };

  return (
    <div className="p-6">
      {showNegotiation && <NegotiationModal />}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">港口大厅</h2>
            <p className="text-slate-500">浏览今日的委托，选择合适的订单承接</p>
          </div>
          
          <button
            onClick={generateDailyCommissions}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            刷新委托
          </button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-r from-amber-100 via-orange-50 to-amber-100 rounded-2xl p-5 mb-6 border-2 border-amber-200 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                  <Scale className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-amber-900 flex items-center gap-2">
                    谈判桌已就位
                    <span className="px-2 py-0.5 bg-amber-600 text-white text-xs rounded-full">新功能</span>
                  </h3>
                  <p className="text-amber-800 text-sm mt-1">
                    不想只按商人开价接单？点击委托卡片上的 <span className="font-bold text-indigo-700">「谈判」</span> 按钮，
                    与商人讨价还价！注意观察每个商人的性格，谈判次数越多越容易谈崩哦~
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {personalitySummary().map(([label, count]) => (
                      <span key={label} className="px-2 py-1 bg-white/70 text-amber-800 text-xs rounded-lg border border-amber-200">
                        <Users className="w-3 h-3 inline mr-1" />
                        {label}商人 x{count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-500" />
                今日委托 ({availableCommissions.length})
              </h3>
              
              {player.timeOfDay === 'evening' || player.timeOfDay === 'night' ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                  <p className="text-amber-700">
                    天色已晚，今日委托已截止。请明天再来！
                  </p>
                </div>
              ) : availableCommissions.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center">
                  <p className="text-slate-500">暂无可用委托，请点击刷新按钮</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableCommissions.map(commission => (
                    <CommissionCard
                      key={commission.id}
                      commission={commission}
                      showAccept={true}
                    />
                  ))}
                </div>
              )}
            </div>
            
            {acceptedCommissions.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-green-500" />
                  已承接 ({acceptedCommissions.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {acceptedCommissions.map(commission => (
                    <CommissionCard
                      key={commission.id}
                      commission={commission}
                      showAccept={false}
                    />
                  ))}
                </div>
              </div>
            )}
            
            {completedCommissions.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-slate-400" />
                  已完成 ({completedCommissions.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {completedCommissions.slice(-4).map(commission => (
                    <CommissionCard
                      key={commission.id}
                      commission={commission}
                      showAccept={false}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-5">
              <h3 className="font-semibold text-slate-800 mb-4">仓库状态</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">已用容量</span>
                  <span className="font-medium text-slate-800">
                    {usedSpace} / {totalCapacity}
                  </span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      usagePercent > 80 ? 'bg-red-500' : usagePercent > 50 ? 'bg-amber-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500">
                  剩余空间: {totalCapacity - usedSpace}
                </p>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-5 border border-indigo-100">
              <h3 className="font-semibold text-indigo-800 mb-3 flex items-center gap-2">
                <Scale className="w-4 h-4" />
                谈判指南
              </h3>
              <ul className="space-y-2 text-sm text-indigo-700">
                <li className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">↓</span>
                  <span><b>压价</b>：让商人降低报酬，吝啬商人最反感</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 font-bold">⏱</span>
                  <span><b>延期</b>：延长交货期限，急躁商人最反对</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">¥</span>
                  <span><b>预付款</b>：先拿部分定金，精明商人不乐意</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 font-bold">🛡</span>
                  <span><b>承诺轻损</b>：若货损则重罚，重信誉商人喜欢</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-100">
              <h3 className="font-semibold text-amber-800 mb-3">经营提示</h3>
              <ul className="space-y-2 text-sm text-amber-700">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">•</span>
                  信誉等级越高，可获得更高的临时加价
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">•</span>
                  易碎货物需要小心运输，货损会影响信誉
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">•</span>
                  紧急订单报酬更高，但期限更短
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500">•</span>
                  选择合适的天气和路线可以减少货损
                </li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-5">
              <h3 className="font-semibold text-slate-800 mb-4">货物说明</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {goodsList.slice(0, 6).map(goods => (
                  <div key={goods.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{goods.icon}</span>
                      <span className="text-slate-700">{goods.name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>重量: {goods.weight}</span>
                      <span>易碎: {goods.fragility}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortHall;
