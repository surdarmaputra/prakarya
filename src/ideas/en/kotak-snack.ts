import type { IdeaText } from '../localize'

export const kotakSnackEn: IdeaText = {
  name: 'Snack Tray',
  pitch: 'A tray with dividers from scrap cardboard for snacks.',
  loadCase: 'Tray filled, lifted with two hands under both ends.',
  params: { w: 'Length', d: 'Width', h: 'Height' },
  parts: {
    base: 'Base',
    wall: 'Long wall',
    end: 'End wall',
    divider: 'Divider',
  },
  joints: {
    'wall-base':
      'Push the tabs on the bottom edge of the Long walls into slots in the Base until the walls stand tight.',
    'end-base': 'The tabs on the bottom edge of the End walls go into slots in the Base.',
    'end-wall':
      'The tabs on both sides of each End wall go into notches in the top edge of the Long walls, so all four walls lock together.',
    'divider-base': 'The tabs on the bottom edge of the Dividers go into slots in the Base.',
    'divider-wall':
      'The tabs on both sides of each Divider go into notches in the Long walls, so the Dividers also hold the walls upright.',
  },
  steps: [
    {
      title: 'Prepare the base',
      text: 'Glue the cardboard layers for the Base and let it dry, then cut the slots for the walls and the Dividers. Sizes and positions are in the Parts list.',
    },
    {
      title: 'Fit the walls',
      text: 'Push both Long walls into the Base, then lower both End walls from above between them.',
    },
    {
      title: 'Fit the dividers',
      text: 'Lower both Dividers from above into the notches and slots to divide the tray into three compartments.',
    },
  ],
}
