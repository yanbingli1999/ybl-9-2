import { X, MessageCircle, TrendingDown, Clock, Coins, ShieldAlert, Handshake, AlertTriangle, Package } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { PERSONALITY_LABELS, PERSONALITY_COLORS } from '../../utils/gameLogic';
import type { NegotiationAction } from '../../utils/gameLogic';
import { useEffect, useRef } from 'react';

const NegotiationModal = () => {
  const {
    negotiationState,
    showNegotiation,
    commissions,
    goodsList,
    cities,
    makeNegotiationAction,
    acceptNegotiatedCommission,
    closeNegotiation,
    error,
    warehouse,
  } = useGameStore();

  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [negotiationState?.log]);

  if (!showNegotiation || !negotiationState) return null;

  const commission = commissions.find(c => c.id === negotiationState.commissionId);
  if (!commission) return null;

  const goods = goodsList.find(g => g.id === commission.goodsId);
  const destination = cities.find(c => c.id === commission.destinationId);
  const terms = negotiationState.currentTerms;
  const merchant = negotiationState.merchant;
  const personalityColor = PERSONALITY_COLORS[merchant.personality];

  const finalReward = commission.reward - terms.priceCut;
  const finalDeadline = commission.deadlineHours + terms.extendedDeadline;
  const hasAnyTerms = terms.priceCut > 0 || terms.extendedDeadline > 0 || terms.advancePayment > 0 || terms.lightDamagePromise;

  const isBroken = negotiationState.mood <= 10 || error?.includes('谈判破裂') || commission.isNegotiationBroken;

  const handleAction = (action: NegotiationAction) => {
    if (isBroken) return;
    makeNegotiationAction(action);
  };

  const handleAccept = () => {
    const newLoad = commission.quantity * (goods?.weight || 1);
    if (warehouse.usedSpace + newLoad > warehouse.capacity) {
      return;
    }
    acceptNegotiatedCommission();
  };

  const getMoodEmoji = () => {
    const mood = negotiationState.mood;
    if (mood >= 80) return '😄';
    if (mood >= 60) return '🙂';
    if (mood >= 40) return '😐';
    if (mood >= 20) return '😟';
    return '😠';
  };

  const getMoodColor = () => {
    const mood = negotiationState.mood;
    if (mood >= 70) return 'bg-green-500';
    if (mood >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const canAccept = !isBroken && warehouse.usedSpace + commission.quantity * (goods?.weight || 1) <= warehouse.capacity;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden max-h-[95vh] flex flex-col border-4 border-amber-200">
        <div className={`p-5 text-white ${
          isBroken 
            ? 'bg-gradient-to-r from-slate-600 to-slate-800' 
            : 'bg-gradient-to-r from-amber-700 to-orange-700'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-5xl">{isBroken ? '😠' : merchant.avatar}</div>
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-2xl font-bold">
                    {merchant.name}
                    {isBroken && <span className="text-sm ml-1 opacity-80">(拂袖而去)</span>}
                  </h2>
                  {!isBroken && (
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${personalityColor}`}>
                      {PERSONALITY_LABELS[merchant.personality]}
                    </span>
                  )}
                  {isBroken && (
                    <span className="px-3 py-1 rounded-full text-sm font-medium border bg-red-500/20 border-red-300/50">
                      谈判破裂
                    </span>
                  )}
                </div>
                <p className={`text-sm mt-1 ${isBroken ? 'text-slate-300' : 'text-amber-100'}`}>
                  {isBroken ? '委托已失效，请返回大厅刷新获取新委托' : merchant.description}
                </p>
              </div>
            </div>
            <button
              onClick={closeNegotiation}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 p-5 flex-1 overflow-hidden">
          <div className="lg:w-1/2 space-y-4 overflow-y-auto">
            <div className="bg-white rounded-2xl p-4 shadow-md border border-amber-100">
              <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-amber-600" />
                谈判状况
              </h3>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="bg-slate-50 rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-500">回合</div>
                  <div className="text-xl font-bold text-slate-700">
                    {negotiationState.round}
                    <span className="text-sm text-slate-400">/{negotiationState.maxRounds}</span>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-500 mb-1">情绪</div>
                  <div className="text-2xl">{getMoodEmoji()}</div>
                  <div className="h-2 bg-slate-200 rounded-full mt-1 overflow-hidden">
                    <div
                      className={`h-full ${getMoodColor()} transition-all duration-500`}
                      style={{ width: `${negotiationState.mood}%` }}
                    />
                  </div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-500">破裂风险</div>
                  <div className={`text-xl font-bold ${
                    negotiationState.breakdownChance > 0.5 ? 'text-red-600' :
                    negotiationState.breakdownChance > 0.25 ? 'text-orange-600' : 'text-green-600'
                  }`}>
                    {Math.round(negotiationState.breakdownChance * 100)}%
                  </div>
                </div>
              </div>
              {isBroken && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span className="text-red-700 text-sm">谈判已破裂，无法继续交涉</span>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-md border border-amber-100">
              <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-600" />
                货物信息
              </h3>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-4xl">{goods?.icon || '📦'}</span>
                <div>
                  <div className="font-bold text-slate-800">{goods?.name || commission.goodsName} x{commission.quantity}</div>
                  <div className="text-sm text-slate-500">目的地：{destination?.name || commission.destinationName}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-red-50 rounded-lg p-2">
                  <div className="text-xs text-red-600">原报酬</div>
                  <div className="font-bold text-red-700 line-through">¥{commission.reward}</div>
                </div>
                <div className="bg-emerald-50 rounded-lg p-2">
                  <div className="text-xs text-emerald-600">谈判后报酬</div>
                  <div className="font-bold text-emerald-700">¥{finalReward}</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-2">
                  <div className="text-xs text-orange-600">原期限</div>
                  <div className="font-bold text-orange-700 line-through">{commission.deadlineHours} 小时</div>
                </div>
                <div className="bg-blue-50 rounded-lg p-2">
                  <div className="text-xs text-blue-600">谈判后期限</div>
                  <div className="font-bold text-blue-700">{finalDeadline} 小时</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-md border border-amber-100">
              <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Handshake className="w-5 h-5 text-amber-600" />
                已达成条款
              </h3>
              {!hasAnyTerms ? (
                <p className="text-slate-400 text-sm text-center py-3">尚未达成任何条款</p>
              ) : (
                <div className="space-y-2">
                  {terms.priceCut > 0 && (
                    <div className="flex items-center justify-between bg-red-50 rounded-lg px-3 py-2">
                      <span className="text-sm text-slate-700 flex items-center gap-2">
                        <TrendingDown className="w-4 h-4 text-red-500" />压价
                      </span>
                      <span className="font-bold text-red-600">-¥{terms.priceCut}</span>
                    </div>
                  )}
                  {terms.extendedDeadline > 0 && (
                    <div className="flex items-center justify-between bg-blue-50 rounded-lg px-3 py-2">
                      <span className="text-sm text-slate-700 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-500" />延期
                      </span>
                      <span className="font-bold text-blue-600">+{terms.extendedDeadline} 小时</span>
                    </div>
                  )}
                  {terms.advancePayment > 0 && (
                    <div className="flex items-center justify-between bg-amber-50 rounded-lg px-3 py-2">
                      <span className="text-sm text-slate-700 flex items-center gap-2">
                        <Coins className="w-4 h-4 text-amber-500" />预付款
                      </span>
                      <span className="font-bold text-amber-600">+¥{terms.advancePayment}</span>
                    </div>
                  )}
                  {terms.lightDamagePromise && (
                    <div className="flex items-center justify-between bg-purple-50 rounded-lg px-3 py-2">
                      <span className="text-sm text-slate-700 flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-purple-500" />承诺轻损送达
                      </span>
                      <span className="font-bold text-purple-600 text-xs">损则重罚</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="lg:w-1/2 flex flex-col gap-4 overflow-hidden">
            <div className="bg-white rounded-2xl shadow-md border border-amber-100 flex flex-col overflow-hidden flex-1">
              <div className="px-4 py-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-800">谈判对话</h3>
              </div>
              <div ref={logRef} className="flex-1 overflow-y-auto p-4 space-y-2 min-h-[200px]">
                {negotiationState.log.map((line, i) => (
                  <div
                    key={i}
                    className={`text-sm p-3 rounded-xl ${
                      line.startsWith('第')
                        ? 'bg-slate-50 text-slate-600 text-xs'
                        : line.includes('告辞') || line.includes('破裂')
                        ? 'bg-red-50 text-red-700 border border-red-100'
                        : 'bg-amber-50 text-amber-900 border border-amber-100'
                    }`}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-md border border-amber-100">
              <h3 className="font-bold text-slate-800 mb-3">谈判策略</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleAction('price_cut')}
                  disabled={isBroken || terms.priceCut >= Math.floor(commission.reward * 0.3)}
                  className="flex items-center justify-center gap-2 px-3 py-3 bg-gradient-to-br from-red-500 to-rose-600 text-white rounded-xl font-medium hover:from-red-400 hover:to-rose-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm shadow-sm"
                >
                  <TrendingDown className="w-4 h-4" />
                  压价
                </button>
                <button
                  onClick={() => handleAction('extend_deadline')}
                  disabled={isBroken || terms.extendedDeadline >= Math.floor(commission.deadlineHours * 0.5)}
                  className="flex items-center justify-center gap-2 px-3 py-3 bg-gradient-to-br from-blue-500 to-cyan-600 text-white rounded-xl font-medium hover:from-blue-400 hover:to-cyan-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm shadow-sm"
                >
                  <Clock className="w-4 h-4" />
                  延期
                </button>
                <button
                  onClick={() => handleAction('advance_payment')}
                  disabled={isBroken || terms.advancePayment >= Math.floor(commission.reward * 0.5)}
                  className="flex items-center justify-center gap-2 px-3 py-3 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl font-medium hover:from-amber-400 hover:to-orange-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm shadow-sm"
                >
                  <Coins className="w-4 h-4" />
                  预付款
                </button>
                <button
                  onClick={() => handleAction('light_damage')}
                  disabled={isBroken || terms.lightDamagePromise}
                  className="flex items-center justify-center gap-2 px-3 py-3 bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-xl font-medium hover:from-purple-400 hover:to-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm shadow-sm"
                >
                  <ShieldAlert className="w-4 h-4" />
                  承诺轻损
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={closeNegotiation}
                className={`py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium transition-all ${
                  isBroken ? 'flex-1' : 'flex-1'
                }`}
              >
                {isBroken ? '返回大厅' : '离开'}
              </button>
              {!isBroken && (
                <button
                  onClick={handleAccept}
                  disabled={!canAccept}
                  className="flex-[2] py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-xl font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
                >
                  <Handshake className="w-5 h-5" />
                  {!canAccept ? '仓库容量不足' : '达成协议并接单'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NegotiationModal;
