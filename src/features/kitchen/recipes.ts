import type { SaveData } from '../../types/game'
import { bondLevel } from '../cat/catLogic'
import { getItem, isGoods } from '../catalog/items'
import { addInventory, fail, type Result } from '../result'
import { addMilestone } from '../journal/milestones'

export type Unlock =
  | { kind: 'start' }
  | { kind: 'bond'; level: number }
  | { kind: 'discover'; crop: string }
  | { kind: 'fish'; fish: string }

export interface Recipe {
  dish: string
  ingredients: Record<string, number>
  unlock: Unlock
}

export const RECIPES: Recipe[] = [
  { dish: 'dish_cookie', ingredients: { flour: 1, sugar: 1, butter: 1 }, unlock: { kind: 'start' } },
  { dish: 'dish_pudding', ingredients: { milk: 1, egg: 1, sugar: 1 }, unlock: { kind: 'start' } },
  { dish: 'dish_fish_treat', ingredients: { fish_minnow: 1, flour: 1 }, unlock: { kind: 'start' } },
  { dish: 'dish_flower_tea', ingredients: { tulip: 2, tea_leaf: 1 }, unlock: { kind: 'discover', crop: 'tulip' } },
  { dish: 'dish_carrot_cake', ingredients: { carrot: 2, flour: 1, egg: 1, sugar: 1 }, unlock: { kind: 'discover', crop: 'carrot' } },
  { dish: 'dish_daisy_milk_tea', ingredients: { daisy: 2, tea_leaf: 1, milk: 1 }, unlock: { kind: 'discover', crop: 'daisy' } },
  { dish: 'dish_tomato_soup', ingredients: { tomato: 3, butter: 1 }, unlock: { kind: 'discover', crop: 'tomato' } },
  { dish: 'dish_sunflower_cookie', ingredients: { sunflower: 1, flour: 1, butter: 1, sugar: 1 }, unlock: { kind: 'discover', crop: 'sunflower' } },
  { dish: 'dish_milk_pudding', ingredients: { milk: 2, egg: 1 }, unlock: { kind: 'bond', level: 2 } },
  { dish: 'dish_strawberry_cake', ingredients: { strawberry: 3, flour: 1, egg: 1, milk: 1, sugar: 1 }, unlock: { kind: 'bond', level: 3 } },
  { dish: 'dish_salmon_bowl', ingredients: { fish_salmon: 1, egg: 1 }, unlock: { kind: 'fish', fish: 'fish_salmon' } },
]

export const getRecipe = (dish: string) => RECIPES.find((r) => r.dish === dish)

export function isUnlocked(recipe: Recipe, save: SaveData): boolean {
  const u = recipe.unlock
  switch (u.kind) {
    case 'start':
      return true
    case 'bond':
      return bondLevel(save.cat.bondPoints).level >= u.level
    case 'discover':
      return save.discovered.includes(u.crop)
    case 'fish':
      return (save.journal.fish[u.fish] ?? 0) > 0
  }
}

/** Những nguyên liệu còn thiếu (id → số lượng thiếu). Rỗng = nấu được. */
export function missingIngredients(recipe: Recipe, save: SaveData): Record<string, number> {
  const missing: Record<string, number> = {}
  for (const [id, need] of Object.entries(recipe.ingredients)) {
    const have = save.inventory[id] ?? 0
    if (have < need) missing[id] = need - have
  }
  return missing
}

/**
 * Nấu một món: trừ nguyên liệu, thêm món vào túi.
 * `perfect` (canh lò chuẩn) được thêm một phần nữa. Không có chuyện nấu hỏng.
 */
export function cook(save: SaveData, dish: string, perfect: boolean, now = Date.now()): Result<{ qty: number }> {
  const recipe = getRecipe(dish)
  if (!recipe || !isGoods(getItem(dish))) return fail('invalid')
  if (!isUnlocked(recipe, save)) return fail('invalid')
  if (Object.keys(missingIngredients(recipe, save)).length > 0) return fail('not-in-inventory')
  let inventory = save.inventory
  for (const [id, need] of Object.entries(recipe.ingredients)) inventory = addInventory(inventory, id, -need)
  const qty = perfect ? 2 : 1
  inventory = addInventory(inventory, dish, qty)
  const journal = { ...save.journal, cooked: { ...save.journal.cooked, [dish]: (save.journal.cooked[dish] ?? 0) + 1 } }
  return { ok: true, qty, save: addMilestone({ ...save, inventory, journal }, 'first-dish', now) }
}
