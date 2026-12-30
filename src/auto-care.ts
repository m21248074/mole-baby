import {inventoryItems} from './catalog';
import {care,getItem,getStage,type GameState} from './game';

export const AUTO_CARE_THRESHOLDS=[30,50,70,90] as const;
export const autoCareThreshold=(value:unknown)=>AUTO_CARE_THRESHOLDS.find(option=>option===value)??50;

const NEEDS=[
 {stat:'hunger',category:'food'},
 {stat:'thirst',category:'drink'},
 {stat:'cleanliness',category:'clean'},
] as const;

/**
 * 数值低于门槛时，从背包拿一件对应用品使用（每次一件）。
 * 先用最便宜的；不会购买，也不碰药水、玩具和换色道具。
 */
export function autoCare(state:GameState,threshold:number,now=Date.now()){
 if(state.sleeping||state.activity||state.outing)return null;
 for(const {stat,category} of NEEDS){
  if(state.stats[stat]>=threshold)continue;
  const choices=inventoryItems(state.inventory)
   .filter(item=>(item.careCategory??item.category)===category&&!item.reusable&&!item.changesColor
    &&(item[stat]??0)>0&&(state.inventory[item.id]??0)>0&&getStage(state.growth)>=item.minStage)
   .sort((a,b)=>a.price-b.price);
  for(const item of choices){
   const result=care(state,'use',item.id,now);
   if(result.ok)return {state:result.state,item:getItem(item.id)!};
  }
 }
 return null;
}
