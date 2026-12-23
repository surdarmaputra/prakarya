import type { IdeaText } from '../localize'

export const rakBukuEn: IdeaText = {
  name: 'Bookshelf',
  pitch: 'A rack of three shelves from scrap cardboard for books and magazines.',
  loadCase: 'Even load on all three Shelves, one third on each shelf.',
  params: { w: 'Width', d: 'Depth', h: 'Height' },
  parts: { side: 'Side', back: 'Back', shelf: 'Shelf', lip: 'Shelf brace' },
  joints: {
    'back-side':
      'Push all four tabs of the Back into the slots in both Sides until their ends are flush with the outer face. A tight slot holds the Back without glue.',
    'shelf-side':
      'Push the tabs at both ends of each Shelf into the slots in the Sides. The slots hold the shelf so it does not drop when books are loaded, without glue.',
    'lip-shelf':
      'Glue the Shelf brace flush under the front edge of each Shelf with glue along its edge and let it dry before the shelf is fitted. Tabs and slots cannot make the two work as a single beam, so this part uses glue.',
    'shelf-back':
      'Push the three tabs on the rear edge of each Shelf into the slots in the Back until their ends are flush with the outer face. The slots hold the rear edge of the shelf so it does not drop, without glue.',
  },
  steps: [
    {
      title: 'Prepare the sides',
      text: 'For each Side, glue the cardboard layers with glue and let it dry. Cut the shape, then cut the slots for the Back and the Shelves. Sizes and positions are in the Parts list.',
    },
    {
      title: 'Fit the back',
      text: 'Cut the Back complete with the tabs at both ends. Lay down one Side with its slots facing up, then push the tabs of the Back into its slots.',
    },
    {
      title: 'Fit the shelves',
      text: 'Glue the layers of each Shelf then cut it complete with its tabs. Glue the Shelf brace under the front edge of each shelf and let it dry. Push the three shelves into the Side that is lying down, press the second Side down from above until all tabs go in, then stand up the rack.',
    },
  ],
}
