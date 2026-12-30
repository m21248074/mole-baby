import {describe,expect,it} from 'vitest';
import {SHOP_ITEMS} from './catalog';
import {buyItems,createPet} from './game';
import {restockOrder,restockTarget} from './shop-restock';

describe('商店补足',()=>{
 it('tops up every consumable in the category to the target and leaves extras',()=>{
  const order=restockOrder({'180001':3,berry:7},'food',5);
  expect(order.quantities['180001']).toBe(2);
  expect(order.quantities.berry).toBeUndefined();
  const pet={...createPet('小拉姆','pink'),coins:100_000,inventory:{'180001':3,berry:7}};
  const result=buyItems(pet,order.quantities);
  expect(result.ok).toBe(true);
  for(const item of SHOP_ITEMS.filter(item=>item.category==='food'&&item.shopAvailable!==false))
   expect(result.state.inventory[item.id]).toBe(item.id==='berry'?7:5);
  expect(pet.coins-result.state.coins).toBe(order.cost);
 });

 it('produces a purchasable order for every consumable category',()=>{
  for(const category of ['food','drink','clean','medicine'] as const){
   const pet={...createPet('小拉姆','pink'),coins:1_000_000,inventory:{}};
   expect(buyItems(pet,restockOrder({},category,5).quantities).ok).toBe(true);
  }
  expect(restockOrder({},'toy',5).count).toBe(0);
 });

 it('falls back to five for invalid targets',()=>{
  expect(restockTarget('abc')).toBe(5);
  expect(restockTarget('0')).toBe(5);
  expect(restockTarget('8')).toBe(8);
 });
});
