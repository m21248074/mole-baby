import {describe,expect,it} from 'vitest';
import {autoCare,autoCareThreshold} from './auto-care';
import {createPet} from './game';

const NOW=1_700_000_000_000;
function pet(stats:Partial<ReturnType<typeof createPet>['stats']>,inventory:Record<string,number>){
 const base=createPet('小拉姆','pink',NOW);
 return {...base,sleeping:false,stats:{...base.stats,hunger:100,thirst:100,cleanliness:100,...stats},inventory};
}

describe('自动照顾',()=>{
 it.each([
  ['hunger','180001'],['thirst','180002'],['cleanliness','180003'],
 ] as const)('uses one item and deducts it when %s is low',(stat,id)=>{
  const result=autoCare(pet({[stat]:10},{[id]:2}),50,NOW);
  expect(result?.state.inventory[id]).toBe(1);
  expect(result?.state.stats[stat]).toBeGreaterThan(10);
 });

 it('uses the cheapest suitable item first',()=>{
  expect(autoCare(pet({hunger:10},{'180019':1,'180001':1}),50,NOW)?.item.id).toBe('180001');
 });

 it('does nothing above the threshold, without stock, or while asleep',()=>{
  expect(autoCare(pet({hunger:60},{'180001':1}),50,NOW)).toBeNull();
  expect(autoCare(pet({hunger:10},{}),50,NOW)).toBeNull();
  expect(autoCare({...pet({hunger:10},{'180001':1}),sleeping:true},50,NOW)).toBeNull();
 });

 it('never uses medicine',()=>{
  expect(autoCare(pet({hunger:10,thirst:10,cleanliness:10},{'180005':1}),50,NOW)).toBeNull();
 });

 it('falls back to the default threshold',()=>{
  expect(autoCareThreshold('abc')).toBe(50);
  expect(autoCareThreshold(70)).toBe(70);
 });
});
