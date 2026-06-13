import type { 
  Commission, 
  Goods, 
  City, 
  Weather, 
  GameEvent,
  Player,
  PlayerVehicle,
  Warehouse,
  SaveGame,
  Trip,
  Merchant,
  MerchantPersonality,
  SpecialTerms,
  NegotiationState,
} from '../../shared/types';
import { DEFAULT_SPECIAL_TERMS } from '../../shared/types';
import { calculateReputationGrade, calculateWarehouseCapacity, calculateWarehouseUpgradeCost } from './settlement';

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const getCurrentDate = (day: number): string => {
  const baseDate = new Date('2024-01-01');
  baseDate.setDate(baseDate.getDate() + day - 1);
  return `${baseDate.getFullYear()}年${baseDate.getMonth() + 1}月${baseDate.getDate()}日`;
};

const MERCHANT_NAMES = [
  '陈掌柜', '李老板', '王夫人', '赵员外', '钱先生', '孙大娘',
  '周商人', '吴掌柜', '郑老板', '冯员外', '陈记', '和兴盛',
  '万宝号', '永顺行', '德昌隆', '福源斋', '义兴号', '聚丰源',
];

const MERCHANT_AVATARS = ['👨‍💼', '👩‍💼', '🧔', '👴', '👵', '🤵', '👨‍🦳', '👩‍🦳'];

const PERSONALITY_CONFIG: Record<MerchantPersonality, {
  patienceBase: number;
  patienceRange: number;
  description: string;
  priceTolerance: number;
  deadlineTolerance: number;
  advanceTolerance: number;
  lightDamageTolerance: number;
  maxNegotiationRounds: number;
}> = {
  impatient: {
    patienceBase: 50,
    patienceRange: 20,
    description: '性格急躁，讨厌讨价还价',
    priceTolerance: 0.08,
    deadlineTolerance: 0.1,
    advanceTolerance: 0.2,
    lightDamageTolerance: 0.5,
    maxNegotiationRounds: 3,
  },
  miserly: {
    patienceBase: 80,
    patienceRange: 15,
    description: '吝啬小气，对价格极其敏感',
    priceTolerance: 0.03,
    deadlineTolerance: 0.3,
    advanceTolerance: 0.05,
    lightDamageTolerance: 0.3,
    maxNegotiationRounds: 6,
  },
  reputable: {
    patienceBase: 70,
    patienceRange: 20,
    description: '重视信誉，对货物质量要求高',
    priceTolerance: 0.15,
    deadlineTolerance: 0.2,
    advanceTolerance: 0.25,
    lightDamageTolerance: 0.08,
    maxNegotiationRounds: 5,
  },
  generous: {
    patienceBase: 90,
    patienceRange: 15,
    description: '慷慨大方，容易让步',
    priceTolerance: 0.2,
    deadlineTolerance: 0.35,
    advanceTolerance: 0.35,
    lightDamageTolerance: 0.5,
    maxNegotiationRounds: 7,
  },
  nervous: {
    patienceBase: 40,
    patienceRange: 25,
    description: '神经质胆小，容易崩溃',
    priceTolerance: 0.12,
    deadlineTolerance: 0.25,
    advanceTolerance: 0.15,
    lightDamageTolerance: 0.2,
    maxNegotiationRounds: 2,
  },
  shrewd: {
    patienceBase: 85,
    patienceRange: 10,
    description: '精明狡猾，每一步都要算',
    priceTolerance: 0.1,
    deadlineTolerance: 0.25,
    advanceTolerance: 0.15,
    lightDamageTolerance: 0.3,
    maxNegotiationRounds: 5,
  },
};

export const PERSONALITY_LABELS: Record<MerchantPersonality, string> = {
  impatient: '急躁',
  miserly: '吝啬',
  reputable: '重信誉',
  generous: '慷慨',
  nervous: '神经质',
  shrewd: '精明',
};

export const PERSONALITY_COLORS: Record<MerchantPersonality, string> = {
  impatient: 'bg-red-500/10 text-red-600 border-red-200',
  miserly: 'bg-yellow-500/10 text-yellow-700 border-yellow-200',
  reputable: 'bg-blue-500/10 text-blue-600 border-blue-200',
  generous: 'bg-green-500/10 text-green-600 border-green-200',
  nervous: 'bg-purple-500/10 text-purple-600 border-purple-200',
  shrewd: 'bg-indigo-500/10 text-indigo-600 border-indigo-200',
};

export const generateRandomMerchant = (): Merchant => {
  const personalities: MerchantPersonality[] = ['impatient', 'miserly', 'reputable', 'generous', 'nervous', 'shrewd'];
  const personality = personalities[Math.floor(Math.random() * personalities.length)];
  const config = PERSONALITY_CONFIG[personality];
  const patience = config.patienceBase + Math.floor(Math.random() * config.patienceRange) - config.patienceRange / 2;
  
  return {
    id: generateId(),
    name: MERCHANT_NAMES[Math.floor(Math.random() * MERCHANT_NAMES.length)],
    personality,
    avatar: MERCHANT_AVATARS[Math.floor(Math.random() * MERCHANT_AVATARS.length)],
    patience: Math.max(20, Math.min(100, patience)),
    description: config.description,
  };
};

export const getPersonalityConfig = (personality: MerchantPersonality) => {
  return PERSONALITY_CONFIG[personality];
};

export const generateRandomCommissions = (
  goodsList: Goods[],
  cities: City[],
  reputationGrade: string,
  count: number = 6
): Commission[] => {
  const commissions: Commission[] = [];
  const destinations = cities.filter(c => c.id !== 'yuegang');
  
  let qualityMultiplier = 1;
  if (reputationGrade === '甲') qualityMultiplier = 1.5;
  else if (reputationGrade === '乙') qualityMultiplier = 1.2;
  else if (reputationGrade === '丁') qualityMultiplier = 0.8;
  
  for (let i = 0; i < count; i++) {
    const goods = goodsList[Math.floor(Math.random() * goodsList.length)];
    const destination = destinations[Math.floor(Math.random() * destinations.length)];
    
    const baseQuantity = Math.floor(Math.random() * 15) + 5;
    const quantity = Math.ceil(baseQuantity * qualityMultiplier);
    
    const baseReward = goods.basePrice * quantity;
    const rewardMultiplier = 1.2 + Math.random() * 0.6;
    const reward = Math.floor(baseReward * rewardMultiplier * qualityMultiplier);
    
    const deadlineBase = 12 + Math.floor(Math.random() * 36);
    const deadlineHours = Math.ceil(deadlineBase / qualityMultiplier);
    
    const isEmergency = Math.random() < 0.2;
    const finalReward = isEmergency ? Math.floor(reward * 1.5) : reward;
    const finalDeadline = isEmergency ? Math.ceil(deadlineHours * 0.7) : deadlineHours;
    
    commissions.push({
      id: generateId(),
      goodsId: goods.id,
      goodsName: goods.name,
      destinationId: destination.id,
      destinationName: destination.name,
      quantity,
      reward: finalReward,
      deadlineHours: finalDeadline,
      fragility: goods.fragility,
      isAccepted: false,
      isNegotiationBroken: false,
      advancePaymentBooked: false,
      createdAt: Date.now(),
      merchant: generateRandomMerchant(),
      specialTerms: { ...DEFAULT_SPECIAL_TERMS },
    });
  }
  
  return commissions;
};

export const getRandomWeather = (weatherList: Weather[]): Weather => {
  const weights = [40, 25, 12, 5, 8, 4, 3, 3];
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;
  
  for (let i = 0; i < weatherList.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return weatherList[i];
    }
  }
  
  return weatherList[0];
};

export const getRandomEvents = (
  eventsList: GameEvent[],
  routeType: 'land' | 'water',
  count: number = 2
): GameEvent[] => {
  const filteredEvents = eventsList.filter(e => {
    if (routeType === 'water' && e.id === 'bandit') return false;
    if (routeType === 'land' && e.id === 'pirate') return false;
    return true;
  });
  
  const selected: GameEvent[] = [];
  const shuffled = [...filteredEvents].sort(() => Math.random() - 0.5);
  
  for (const event of shuffled) {
    if (selected.length >= count) break;
    if (Math.random() < event.probability * 2) {
      selected.push(event);
    }
  }
  
  return selected;
};

export const createInitialPlayer = (): Player => {
  return {
    id: generateId(),
    name: '月港邮差',
    gold: 1000,
    reputation: 600,
    reputationGrade: '丙',
    priceBonus: 0,
    currentDay: 1,
    timeOfDay: 'morning',
  };
};

export const createInitialVehicles = (): PlayerVehicle[] => {
  return [
    {
      id: generateId(),
      vehicleId: 'donkey-cart',
      name: '驴车',
      type: 'land',
      capacity: 50,
      speed: 12,
      costPerHour: 5,
      icon: '🐴',
      isAvailable: true,
    },
    {
      id: generateId(),
      vehicleId: 'small-boat',
      name: '小渡船',
      type: 'water',
      capacity: 80,
      speed: 20,
      costPerHour: 15,
      icon: '⛵',
      isAvailable: true,
    },
  ];
};

export const createInitialWarehouse = (): Warehouse => {
  const level = 1;
  return {
    id: generateId(),
    level,
    capacity: calculateWarehouseCapacity(level),
    usedSpace: 0,
    upgradeCost: calculateWarehouseUpgradeCost(level),
  };
};

export const createInitialSaveGame = (): SaveGame => {
  const player = createInitialPlayer();
  const repInfo = calculateReputationGrade(player.reputation);
  player.reputationGrade = repInfo.grade;
  player.priceBonus = repInfo.priceBonus;
  
  return {
    player,
    commissions: [],
    trips: [],
    vehicles: createInitialVehicles(),
    warehouse: createInitialWarehouse(),
    ledger: [],
    currentWeatherId: 'sunny',
    savedAt: Date.now(),
  };
};

export const advanceTime = (player: Player): Player => {
  const timeOrder: Player['timeOfDay'][] = ['morning', 'afternoon', 'evening', 'night'];
  const currentIndex = timeOrder.indexOf(player.timeOfDay);
  
  let newTimeOfDay: Player['timeOfDay'];
  let newDay = player.currentDay;
  
  if (currentIndex === timeOrder.length - 1) {
    newTimeOfDay = 'morning';
    newDay += 1;
  } else {
    newTimeOfDay = timeOrder[currentIndex + 1];
  }
  
  return {
    ...player,
    timeOfDay: newTimeOfDay,
    currentDay: newDay,
  };
};

export const getTimeOfDayName = (timeOfDay: Player['timeOfDay']): string => {
  const names: Record<Player['timeOfDay'], string> = {
    morning: '清晨',
    afternoon: '午后',
    evening: '傍晚',
    night: '夜晚',
  };
  return names[timeOfDay];
};

export const canAcceptCommission = (
  commission: Commission,
  warehouse: Warehouse,
  goodsList: Goods[],
  acceptedCommissions: Commission[]
): { canAccept: boolean; reason?: string } => {
  const goods = goodsList.find(g => g.id === commission.goodsId);
  if (!goods) {
    return { canAccept: false, reason: '货物信息不存在' };
  }
  
  const newLoad = commission.quantity * goods.weight;
  const currentLoad = acceptedCommissions.reduce((total, c) => {
    const g = goodsList.find(good => good.id === c.goodsId);
    return total + (c.quantity * (g?.weight || 1));
  }, 0);
  
  if (currentLoad + newLoad > warehouse.capacity) {
    return { canAccept: false, reason: '仓库容量不足' };
  }
  
  return { canAccept: true };
};

export const calculateWarehouseUsedSpace = (
  commissions: Commission[],
  goodsList: Goods[],
  completedTrips: Trip[]
): number => {
  const activeCommissions = commissions.filter(c => c.isAccepted && !c.isCompleted);
  
  return activeCommissions.reduce((total, commission) => {
    const goods = goodsList.find(g => g.id === commission.goodsId);
    return total + (commission.quantity * (goods?.weight || 1));
  }, 0);
};

export const getTimeOfDayHours = (timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night'): number => {
  const hoursMap: Record<'morning' | 'afternoon' | 'evening' | 'night', number> = {
    morning: 6,
    afternoon: 12,
    evening: 18,
    night: 24,
  };
  return hoursMap[timeOfDay];
};

export const calculateTotalGameHours = (day: number, timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night'): number => {
  return (day - 1) * 24 + getTimeOfDayHours(timeOfDay);
};

export const calculateIsLateGameTime = (
  acceptedGameHours: number,
  deadlineHours: number,
  departedGameHours: number,
  totalTripHours: number,
  extraDelay: number
): boolean => {
  const deadlineGameTime = acceptedGameHours + deadlineHours;
  const arrivalGameTime = departedGameHours + totalTripHours + extraDelay;
  return arrivalGameTime > deadlineGameTime;
};

export const createInitialNegotiationState = (
  commission: Commission,
  merchant: Merchant
): NegotiationState => {
  const config = getPersonalityConfig(merchant.personality);
  return {
    commissionId: commission.id,
    merchant,
    currentTerms: { ...DEFAULT_SPECIAL_TERMS },
    round: 1,
    mood: merchant.patience,
    maxRounds: config.maxNegotiationRounds,
    breakdownChance: 0,
    log: [`${merchant.name} 坐下来说："这批货很重要，我们来谈谈条件吧。"`],
  };
};

export type NegotiationAction = 'price_cut' | 'extend_deadline' | 'advance_payment' | 'light_damage';

export interface NegotiationResult {
  success: boolean;
  breakdown: boolean;
  newState: NegotiationState;
  merchantMessage: string;
  moodChange: number;
}

export const performNegotiationAction = (
  state: NegotiationState,
  action: NegotiationAction,
  commission: Commission,
  playerReputation: number
): NegotiationResult => {
  const config = getPersonalityConfig(state.merchant.personality);
  const repBonus = (playerReputation - 500) / 5000;
  
  let terms = { ...state.currentTerms };
  let moodChange = 0;
  let merchantMessage = '';
  let breakdown = false;
  
  let acceptanceChance = state.mood / 100 + repBonus;
  
  switch (action) {
    case 'price_cut': {
      const maxCut = Math.floor(commission.reward * (config.priceTolerance + repBonus));
      const proposedCut = Math.max(50, Math.floor(commission.reward * 0.08));
      const actualCut = Math.min(proposedCut, maxCut - terms.priceCut);
      
      if (actualCut <= 0) {
        moodChange = -15;
        merchantMessage = `"价格已经是底线了，不能再降了！"`;
        acceptanceChance *= 0.4;
      } else {
        acceptanceChance *= 0.7;
        if (Math.random() < acceptanceChance) {
          terms.priceCut += actualCut;
          moodChange = state.merchant.personality === 'miserly' ? -10 : -5;
          const cuts = ['略一沉吟', '叹了口气', '咬了咬牙', '皱了皱眉'];
          merchantMessage = `"${cuts[Math.floor(Math.random() * cuts.length)]}，便宜 ${actualCut} 文，就这一次。"`;
        } else {
          moodChange = state.merchant.personality === 'miserly' ? -12 : -7;
          merchantMessage = `"价格实在压得太低了，我做不了这个主。"`;
        }
      }
      break;
    }
    case 'extend_deadline': {
      const maxExtend = Math.floor(commission.deadlineHours * (config.deadlineTolerance + repBonus));
      const proposedExtend = Math.max(3, Math.floor(commission.deadlineHours * 0.15));
      const actualExtend = Math.min(proposedExtend, maxExtend - terms.extendedDeadline);
      
      if (actualExtend <= 0) {
        moodChange = -10;
        merchantMessage = `"期限不能再拖了，这批货赶着用呢！"`;
        acceptanceChance *= 0.5;
      } else {
        acceptanceChance *= 0.8;
        if (Math.random() < acceptanceChance) {
          terms.extendedDeadline += actualExtend;
          moodChange = state.merchant.personality === 'impatient' ? -12 : -3;
          const extends_ = ['算了', '行吧', '那就', '这样吧'];
          merchantMessage = `"${extends_[Math.floor(Math.random() * extends_.length)]}，宽限你 ${actualExtend} 小时。"`;
        } else {
          moodChange = state.merchant.personality === 'impatient' ? -8 : -5;
          merchantMessage = `"再延的话就耽误事了，不行。"`;
        }
      }
      break;
    }
    case 'advance_payment': {
      const maxAdvance = Math.floor(commission.reward * (config.advanceTolerance + repBonus));
      const proposedAdvance = Math.max(50, Math.floor(commission.reward * 0.15));
      const actualAdvance = Math.min(proposedAdvance, maxAdvance - terms.advancePayment);
      
      if (actualAdvance <= 0) {
        moodChange = -12;
        merchantMessage = `"先钱后货的规矩不能破！不能再预付了！"`;
        acceptanceChance *= 0.3;
      } else {
        acceptanceChance *= 0.6;
        if (Math.random() < acceptanceChance) {
          terms.advancePayment += actualAdvance;
          moodChange = state.merchant.personality === 'shrewd' ? -10 : -6;
          const advances = ['看你挺有诚意', '好吧', '勉强答应', '行个方便'];
          merchantMessage = `"${advances[Math.floor(Math.random() * advances.length)]}，先给你 ${actualAdvance} 文定金。"`;
        } else {
          moodChange = -8;
          merchantMessage = `"我这小本生意，哪能先垫这么多钱。"`;
        }
      }
      break;
    }
    case 'light_damage': {
      acceptanceChance *= (0.5 + config.lightDamageTolerance);
      if (Math.random() < acceptanceChance) {
        terms.lightDamagePromise = true;
        moodChange = state.merchant.personality === 'reputable' ? -3 : +5;
        const promises = ['这个可以有', '算你有担当', '行，信你一次', '这样最好'];
        merchantMessage = `"${promises[Math.floor(Math.random() * promises.length)]}！答应轻损送达就一定要做到。"`;
      } else {
        moodChange = state.merchant.personality === 'reputable' ? -10 : -2;
        merchantMessage = `"你说得好听，到时候做不到怎么办？"`;
      }
      break;
    }
  }
  
  let newMood = Math.max(0, Math.min(100, state.mood + moodChange));
  let breakdownChance = state.breakdownChance;
  
  breakdownChance += (state.round / state.maxRounds) * 0.15;
  breakdownChance += (1 - newMood / 100) * 0.1;
  if (state.round > state.maxRounds) {
    breakdownChance += 0.3;
  }
  if (state.merchant.personality === 'nervous') {
    breakdownChance += 0.05;
  }
  breakdownChance = Math.min(0.85, breakdownChance);
  
  if (Math.random() < breakdownChance || newMood <= 10) {
    breakdown = true;
    merchantMessage = `"谈不下去了！告辞！" ${state.merchant.name} 拂袖而去。`;
  }
  
  const newLog = [
    ...state.log,
    `第 ${state.round} 回合 - 你提出了${actionLabel(action)}的要求`,
    merchantMessage,
  ];
  
  return {
    success: !breakdown,
    breakdown,
    newState: {
      ...state,
      currentTerms: terms,
      round: state.round + 1,
      mood: newMood,
      breakdownChance,
      log: newLog,
    },
    merchantMessage,
    moodChange,
  };
};

const actionLabel = (action: NegotiationAction): string => {
  switch (action) {
    case 'price_cut': return '压价';
    case 'extend_deadline': return '延期';
    case 'advance_payment': return '预付款';
    case 'light_damage': return '承诺轻损';
  }
};

export const finalizeCommissionWithTerms = (
  commission: Commission,
  terms: SpecialTerms
): Commission => {
  const finalReward = Math.max(1, commission.reward - terms.priceCut);
  const finalDeadline = commission.deadlineHours + terms.extendedDeadline;
  
  return {
    ...commission,
    reward: finalReward,
    deadlineHours: finalDeadline,
    specialTerms: terms,
    advancePaymentReceived: terms.advancePayment,
    lightDamagePenaltyPaid: false,
  };
};
