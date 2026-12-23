import type { IdeaText } from '../localize'

export const mejaBukuEn: IdeaText = {
  name: 'Book Table',
  pitch: 'A small table from scrap cardboard for reading or putting books on.',
  loadCase: 'Even load on the Top.',
  params: { w: 'Width', d: 'Depth', h: 'Height' },
  parts: { side: 'Side', back: 'Back', top: 'Top', apron: 'Front brace' },
  joints: {
    'back-side':
      'Push the tabs at the left and right ends of the Back into the slots in each Side until their ends are flush with the outer face. A tight slot holds the Back without glue.',
    'side-top':
      'Press the Top down until the tabs of both Sides go into its slots and are flush with the surface of the Top. This joint locks the frame without glue; add a dab of glue to the tabs if you want it permanent.',
    'apron-top':
      'Glue the Front brace flush under the front edge of the Top with glue along its edge and let it dry before the Top is fitted. Tabs and slots cannot make the two work as a single beam, so this part uses glue.',
  },
  steps: [
    {
      title: 'Prepare the sides',
      text: 'For each Side, glue the cardboard layers with glue and let it dry. Cut the shape complete with the tabs on the top edge, then cut the slots for the Back. Sizes and positions are in the Parts list.',
    },
    {
      title: 'Fit the back',
      text: 'Cut the Back complete with the tabs at both ends. Stand up both Sides, then fit the Back between them.',
    },
    {
      title: 'Fit the top',
      text: 'Glue the layers of the Top and let it dry, then cut its slots exactly on the line so the joint is tight. First glue the Front brace under the front edge of the Top, then place the Top on the frame.',
    },
  ],
}
