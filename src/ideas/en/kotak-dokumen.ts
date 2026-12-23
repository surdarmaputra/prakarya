import type { IdeaText } from '../localize'

export const kotakDokumenEn: IdeaText = {
  name: 'Document Box',
  pitch: 'A box with a lid from scrap cardboard for storing paper and folders.',
  loadCase: 'Box filled, lifted with two hands under both ends.',
  params: { w: 'Length', d: 'Width', h: 'Height' },
  parts: {
    base: 'Base',
    wall: 'Long wall',
    end: 'End wall',
    lid: 'Lid',
    lip: 'Lid lip',
  },
  joints: {
    'base-wall':
      'The tabs on both long edges of the Base go into closed slots at the bottom of the Long walls. When the box is lifted, the Base hangs on these tabs, so cut the slots tight.',
    'end-base':
      'The tabs on the bottom edge of the End walls go into slots in the Base, so the end walls stand on the Base.',
    'end-wall':
      'The tabs on both sides of each End wall go into notches in the top edge of the Long walls, so all four walls lock together.',
    'lip-lid':
      'Push the tabs of the Lid lip into the slots in the Lid until flush with its top surface. Add a dab of glue so the lip does not come loose when the lid is opened often.',
  },
  steps: [
    {
      title: 'Prepare the base',
      text: 'Glue the cardboard layers for the Base and let it dry, then cut it complete with the tabs on both long edges and the slots for the End walls. Sizes and positions are in the Parts list.',
    },
    {
      title: 'Fit the long walls',
      text: 'Cut both Long walls complete with the Base slots at the bottom and the notches on the top edge. Lay down one Long wall with its slots facing up, push the tabs of the Base into its slots, then stand the two up together with the Base.',
    },
    {
      title: 'Fit the end walls',
      text: 'Lower each End wall from above between the two Long walls until its side tabs go into the notches in the walls, its bottom tab goes into the slot in the Base, and its end sits on the Base.',
    },
    {
      title: 'Make the lid',
      text: 'Fit both Lid lips under the Lid. When the Lid is fitted, the lips go inside the box and hold the Lid so it does not slide.',
    },
  ],
}
