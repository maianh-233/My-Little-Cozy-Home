import Phaser from 'phaser'
import { LivingScene } from './LivingScene'
import { GardenPlots } from '../systems/GardenPlots'
import { Butterflies, fenceBird } from '../entities/Critters'
import { floatText, harvestPop, sparkles, waterDrops } from '../interactions/effects'
import { WeatherLayer } from '../systems/WeatherLayer'
import { AmbienceLayer } from '../systems/AmbienceLayer'
import { sfx } from '../../services/audio'
import { GARDEN_GROUND_TOP } from '../art/itemArt'
import { RES, type Point } from '../config/constants'
import { useGameStore } from '../../stores/gameStore'
import { plotStatus } from '../../features/garden/gardenLogic'
import { getItem } from '../../features/catalog/items'
import { saveSoon } from '../../services/autosave'
import type { SaveData } from '../../types/game'
import { t } from '../../i18n'

const store = () => useGameStore.getState()

/** Khu vườn: trồng cây, tưới nước, thu hoạch, ngắm bướm. */
export class GardenScene extends LivingScene {
  protected readonly location = 'garden' as const
  private plots!: GardenPlots
  private butterflies!: Butterflies

  constructor() {
    super('Garden')
  }

  protected buildBackground(): Phaser.GameObjects.Image {
    const bg = this.add.image(0, 0, 'garden_bg').setOrigin(0).setScale(1 / RES).setDepth(-1000)
    // Cửa nhà bên trái: bấm để vào nhà.
    const door = this.add.zone(59, 300, 80, 170).setInteractive({ useHandCursor: true })
    door.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation()
      store().setLocation('home')
    })
    return bg
  }

  protected groundTop(): number {
    return GARDEN_GROUND_TOP + 20
  }

  protected setupExtras(): void {
    this.plots = new GardenPlots(this, (i) => this.onPlotClick(i))
    this.butterflies = new Butterflies(this, 3, (species, x, y) => {
      sparkles(this, x, y, 5)
      sfx('blip')
      if (store().observeButterfly(species.id)) store().toast(t.toast.newButterfly(species.name), 'success')
      else floatText(this, x, y - 30, `🦋 ${species.name}`)
    })
    fenceBird(this, GARDEN_GROUND_TOP - 52)
    // Bướm trốn khi trời mưa và đi ngủ ban đêm.
    let rain = false
    let night = false
    const updateButterflies = () => this.butterflies.setHidden(rain || night)
    new WeatherLayer(this, 'outdoor', undefined, (w) => {
      rain = w === 'rain'
      updateButterflies()
    })
    new AmbienceLayer(this, 'garden', 'outdoor', undefined, (phase) => {
      night = phase === 'night'
      updateButterflies()
    })
    this.plots.sync(store().save?.garden.plots ?? [], Date.now())
  }

  protected watchTarget(): Point | null {
    return this.butterflies.nearest(this.cat.x, this.cat.y - 60)
  }

  protected onStoreChange(now: SaveData | null, prev: SaveData | null): void {
    if (now && now.garden.plots !== prev?.garden.plots) this.plots.sync(now.garden.plots, Date.now())
  }

  private onPlotClick(i: number): void {
    const s = store()
    if (s.decorMode || !s.save) return
    const plot = s.save.garden.plots[i]
    const pos = this.plots.center(i)
    const status = plotStatus(plot, Date.now())
    switch (status.kind) {
      case 'empty':
        sfx('click')
        s.openPanel('seeds', { seedPlot: i })
        break
      case 'needs-water':
        if (s.water(i)) {
          waterDrops(this, pos.x, pos.y)
          sfx('water')
          saveSoon()
        }
        break
      case 'growing':
        floatText(this, pos.x, pos.y - 70, t.garden.growing(status.secondsLeft))
        break
      case 'ready': {
        const firstTime = !s.save.discovered.includes(plot.cropId!)
        const res = s.harvest(i)
        if (!res) return
        const name = getItem(res.cropId)?.name ?? ''
        harvestPop(this, pos.x, pos.y - 20, `crop_${res.cropId}`, res.qty)
        sfx('harvest')
        s.toast(t.toast.harvested(res.qty, name), 'success')
        if (firstTime) s.toast(t.toast.newDiscovery(name), 'success')
        this.brain.cheer()
        saveSoon()
        break
      }
    }
  }
}
