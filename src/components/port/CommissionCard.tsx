import { Package, MapPin, Clock, Coins, AlertTriangle, Check, MessageSquare, ShieldAlert, TrendingDown } from 'lucide-react';
import type { Commission } from '../../../shared/types';
import { useGameStore } from '../../store/useGameStore';
import { PERSONALITY_LABELS, PERSONALITY_COLORS } from '../../utils/gameLogic';

interface CommissionCardProps {
  commission: Commission;
  showAccept?: boolean;
  showSelect?: boolean;
  isSelected?: boolean;
}

const CommissionCard = ({ 
  commission, 
  showAccept = true, 
  showSelect = false,
  isSelected = false 
}: CommissionCardProps) => {
  const { acceptCommission, selectCommission, goodsList, cities, player, warehouse, startNegotiation } = useGameStore();
  
  const goods = goodsList.find(g => g.id === commission.goodsId);
  const destination = cities.find(c => c.id === commission.destinationId);
  const merchant = commission.merchant;
  const terms = commission.specialTerms;
  
  const handleAccept = () => {
    acceptCommission(commission.id);
  };
  
  const handleNegotiate = () => {
    startNegotiation(commission.id);
  };
  
  const handleSelect = () => {
    selectCommission(commission.id);
  };

  const getFragilityColor = (fragility: number) => {
    if (fragility >= 80) return 'text-red-500 bg-red-500/10';
    if (fragility >= 50) return 'text-orange-500 bg-orange-500/10';
    return 'text-green-500 bg-green-500/10';
  };

  const getFragilityLabel = (fragility: number) => {
    if (fragility >= 80) return '极高';
    if (fragility >= 50) return '中等';
    return '较低';
  };

  const bonusMultiplier = 1 + (player.priceBonus / 100);
  const adjustedReward = Math.floor(commission.reward * bonusMultiplier);
  const isEmergency = commission.deadlineHours < 15;

  const hasSpecialTerms = terms && (
    terms.priceCut > 0 ||
    terms.extendedDeadline > 0 ||
    terms.advancePayment > 0 ||
    terms.lightDamagePromise
  );

  return (
    <div className={`relative bg-white rounded-xl shadow-md border-2 transition-all hover:shadow-lg ${
      isSelected ? 'border-amber-500 ring-2 ring-amber-500/30' : 
      commission.isNegotiationBroken ? 'border-red-200' : 'border-slate-200'
    } ${commission.isAccepted || commission.isNegotiationBroken ? 'opacity-60' : ''}`}>
      {isEmergency && !commission.isNegotiationBroken && (
        <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
          紧急
        </div>
      )}
      {commission.isNegotiationBroken && (
        <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-slate-700 text-white text-xs font-bold rounded-full flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          已失效
        </div>
      )}
      
      <div className="p-4">
        {merchant && showAccept && !commission.isAccepted && (
          <div className={`flex items-center gap-2 mb-3 p-2 rounded-lg border ${
            commission.isNegotiationBroken 
              ? 'bg-slate-50 border-slate-200 text-slate-500' 
              : PERSONALITY_COLORS[merchant.personality]
          }`}>
            <span className="text-2xl">{commission.isNegotiationBroken ? '😤' : merchant.avatar}</span>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">
                {merchant.name}
                {commission.isNegotiationBroken && <span className="text-xs ml-1">(已离开)</span>}
              </div>
              <div className="text-xs opacity-80">
                <span className="px-1.5 py-0.5 rounded bg-white/50 mr-1">
                  {PERSONALITY_LABELS[merchant.personality]}
                </span>
                {!commission.isNegotiationBroken && `耐心:${merchant.patience}`}
              </div>
            </div>
          </div>
        )}
        {commission.isNegotiationBroken && showAccept && !commission.isAccepted && (
          <div className="mb-3 p-2 bg-red-50 rounded-lg border border-red-100 text-xs text-red-600 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            谈判破裂，委托已失效，请刷新获取新委托
          </div>
        )}
        
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl">{goods?.icon || '📦'}</span>
            <div>
              <h3 className="font-bold text-slate-800">
                {goods?.name || commission.goodsName}
              </h3>
              <p className="text-sm text-slate-500">x{commission.quantity}</p>
            </div>
          </div>
          
          <div className={`px-2 py-1 rounded text-xs font-medium ${getFragilityColor(commission.fragility)}`}>
            <AlertTriangle className="w-3 h-3 inline mr-1" />
            易碎度: {getFragilityLabel(commission.fragility)}
          </div>
        </div>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span>目的地: </span>
            <span className="font-medium text-slate-800">{destination?.name || commission.destinationName}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>期限: </span>
            <span className={`font-medium ${isEmergency ? 'text-red-500' : 'text-slate-800'}`}>
              {commission.deadlineHours} 小时
              {terms && terms.extendedDeadline > 0 && (
                <span className="text-blue-500 text-xs ml-1">(+{terms.extendedDeadline})</span>
              )}
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <Package className="w-4 h-4 text-slate-400" />
            <span className="text-slate-600">重量: </span>
            <span className="font-medium text-slate-800">
              {commission.quantity * (goods?.weight || 1)}
            </span>
          </div>
        </div>

        {hasSpecialTerms && commission.isAccepted && (
          <div className="mb-3 p-2 bg-indigo-50 rounded-lg border border-indigo-100">
            <div className="text-xs font-medium text-indigo-700 mb-1">📜 特殊条款</div>
            <div className="flex flex-wrap gap-1">
              {terms && terms.priceCut > 0 && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-red-100 text-red-700 flex items-center gap-0.5">
                  <TrendingDown className="w-3 h-3" />压价¥{terms.priceCut}
                </span>
              )}
              {terms && terms.extendedDeadline > 0 && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 flex items-center gap-0.5">
                  <Clock className="w-3 h-3" />延期{terms.extendedDeadline}h
                </span>
              )}
              {terms && terms.advancePayment > 0 && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 flex items-center gap-0.5">
                  <Coins className="w-3 h-3" />定金¥{terms.advancePayment}
                </span>
              )}
              {terms && terms.lightDamagePromise && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 flex items-center gap-0.5">
                  <ShieldAlert className="w-3 h-3" />承诺轻损
                </span>
              )}
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1">
            <Coins className="w-5 h-5 text-amber-500" />
            <span className="text-xl font-bold text-amber-600">
              {adjustedReward.toLocaleString()}
            </span>
            {terms && terms.priceCut > 0 && (
              <span className="text-xs text-red-500 line-through ml-1">
                {(commission.reward + terms.priceCut).toLocaleString()}
              </span>
            )}
            {player.priceBonus !== 0 && (
              <span className={`text-xs ${
                player.priceBonus > 0 ? 'text-green-500' : 'text-red-500'
              }`}>
                ({player.priceBonus > 0 ? '+' : ''}{player.priceBonus}%)
              </span>
            )}
          </div>
          
          {showAccept && !commission.isAccepted && !commission.isCompleted && (
            <div className="flex gap-2">
              <button
                onClick={handleNegotiate}
                disabled={commission.isNegotiationBroken}
                className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium rounded-lg hover:from-indigo-400 hover:to-purple-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:from-slate-400 disabled:to-slate-400"
              >
                <MessageSquare className="w-4 h-4" />
                谈判
              </button>
              <button
                onClick={handleAccept}
                disabled={
                  commission.isNegotiationBroken ||
                  warehouse.usedSpace + commission.quantity * (goods?.weight || 1) > warehouse.capacity
                }
                className="flex items-center gap-1 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium rounded-lg hover:from-amber-400 hover:to-orange-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:from-slate-400 disabled:to-slate-400"
              >
                <Check className="w-4 h-4" />
                {commission.isNegotiationBroken ? '已失效' : '接单'}
              </button>
            </div>
          )}
          
          {showSelect && commission.isAccepted && !commission.isCompleted && (
            <button
              onClick={handleSelect}
              className={`flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                isSelected
                  ? 'bg-amber-500 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isSelected ? <Check className="w-4 h-4" /> : null}
              {isSelected ? '已选择' : '选择'}
            </button>
          )}
          
          {commission.isCompleted && (
            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-lg">
              已完成
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommissionCard;
