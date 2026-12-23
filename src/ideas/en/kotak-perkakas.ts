import type { IdeaText } from '../localize'

export const kotakPerkakasEn: IdeaText = {
  name: 'Toolbox',
  pitch: 'A box with a handle from scrap cardboard for carrying small tools.',
  loadCase: 'Box filled, carried by the Handle.',
  params: { w: 'Length', d: 'Width', h: 'Wall height' },
  parts: {
    end: 'End wall',
    base: 'Base',
    wall: 'Long wall',
    handle: 'Handle',
  },
  joints: {
    'base-wall':
      'The tabs on both long edges of the Base go into closed slots at the bottom of the Long walls. When the box is lifted, the Base hangs on these tabs, so cut the slots tight.',
    'wall-end':
      'The tabs at both ends of the Long walls go into slots in the End walls and keep the contents of the box from coming out.',
    'handle-end':
      'The tabs at both ends of the Handle go into the top slots of the End walls. The Handle joins both End walls; add a dab of glue to its tabs if the box is often carried full.',
  },
  steps: [
    {
      title: 'Prepare the end walls',
      text: 'For each End wall, glue the cardboard layers with glue and let it dry, then cut the slots for the Long walls and the Handle. Sizes and positions are in the Parts list.',
    },
    {
      title: 'Prepare the base',
      text: 'Glue the layers of the Base with glue and let it dry, then cut it complete with the tabs on both long edges.',
    },
    {
      title: 'Fit the long walls',
      text: 'Cut both Long walls complete with the Base slots and the tabs at both ends. Push the tabs of the Base into the slots in both Long walls, then lay down one End wall with its slots facing up and push the tabs of the Long walls into its slots.',
    },
    {
      title: 'Fit the handle',
      text: 'Glue the layers of the Handle then push both of its ends into the top slots of the End walls. Press the second End wall down from above until all tabs go in, then stand up the box.',
    },
  ],
}
