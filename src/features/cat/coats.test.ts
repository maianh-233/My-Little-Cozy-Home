import { describe, expect, it } from 'vitest'
import { catFrames, catPortrait, catTextureKey, COATS, NO_OUTFIT } from '../../game/art/catArt'
import { C } from '../../game/art/palette'
import { createNewSave, normalizeSave } from '../../services/saveService'
import { COAT_IDS } from './coats'
import { itemsOf } from '../catalog/items'

describe('màu lông mèo', () => {
  it('mỗi màu lông thay hết màu lông cam trong mọi khung hình', () => {
    for (const coat of COAT_IDS.filter((c) => c !== 'ginger')) {
      const frames = Object.values(catFrames({ hat: itemsOf('hat')[0].id, neck: itemsOf('neck')[0].id }, coat)).join('')
      for (const ginger of [C.fur, C.furShade, C.furStripe, C.furLight]) expect(frames).not.toContain(ginger)
      expect(frames).toContain(COATS[coat].fur)
    }
  })

  it('mèo cam giữ nguyên hình vẽ gốc', () => {
    expect(catFrames(NO_OUTFIT, 'ginger')).toEqual(catFrames())
    expect(catPortrait()).toContain(C.fur)
  })

  it('key texture khác nhau theo màu lông', () => {
    expect(catTextureKey('idle_0', NO_OUTFIT, 'tabby')).not.toBe(catTextureKey('idle_0', NO_OUTFIT, 'cream'))
  })

  it('bản lưu nhớ màu lông, bản cũ hoặc sai thì dùng mèo cam', () => {
    const save = createNewSave('Mun', 1, 'smoky')
    expect(normalizeSave(save)?.cat.coat).toBe('smoky')
    expect(normalizeSave({ ...save, cat: { ...save.cat, coat: 'cầu vồng' } })?.cat.coat).toBe('ginger')
    expect(normalizeSave({ version: 1, cat: { name: 'Cũ' } })?.cat.coat).toBe('ginger')
  })
})
