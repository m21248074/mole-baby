import {SHOP_ITEMS} from './catalog';
import type {ItemCategory} from './game';
import {customPotionColor} from './pet-color';

const STORAGE_KEY='mole-restock-target';
export const DEFAULT_RESTOCK_TARGET=5;
export const restockTarget=(value:unknown)=>{
 const target=Math.floor(Number(value));
 return target>=1&&target<=99?target:DEFAULT_RESTOCK_TARGET;
};
export const readRestockTarget=()=>{try{return restockTarget(localStorage.getItem(STORAGE_KEY))}catch{return DEFAULT_RESTOCK_TARGET}};
export const saveRestockTarget=(target:number)=>{try{localStorage.setItem(STORAGE_KEY,String(target))}catch{/* 只是偏好设置。 */}};

/** 这一类里不足目标数量的消耗品各要买几份；玩具和自调药水不算。 */
export function restockOrder(inventory:Readonly<Record<string,number>>,category:ItemCategory,target:number){
 const quantities:Record<string,number>={};
 let count=0,cost=0;
 for(const item of SHOP_ITEMS){
  if(item.category!==category||item.reusable||item.shopAvailable===false||customPotionColor(item.id))continue;
  const missing=target-(inventory[item.id]??0);
  if(missing<=0)continue;
  quantities[item.id]=missing;count+=missing;cost+=missing*item.price;
 }
 return {quantities,count,cost};
}
