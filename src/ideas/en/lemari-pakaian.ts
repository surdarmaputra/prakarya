import type { IdeaText } from '../localize'

export const lemariPakaianEn: IdeaText = {
  name: 'Wardrobe',
  pitch: 'A two-tier wardrobe from scrap cardboard for folded clothes.',
  loadCase: 'Even load on all three Shelves, one third on each shelf.',
  params: { w: 'Width', d: 'Depth', h: 'Height' },
  parts: {
    side: 'Lower side',
    'side-upper': 'Upper side',
    base: 'Base',
    top: 'Top',
    'back-lower': 'Lower back',
    'back-upper': 'Upper back',
    shelf: 'Lower shelf',
    'shelf-upper': 'Upper shelf',
    lip: 'Lower shelf brace',
    'lip-upper': 'Upper shelf brace',
  },
  joints: {
    'side-base':
      'Push the tabs on the bottom edge of each Lower side into slots in the Base until the Sides stand tight. Add a dab of glue to the tabs if the wardrobe is often moved.',
    'back-side':
      'Push all four tabs of the Lower back into the slots in both Lower sides until their ends are flush with the outer face. A tight slot holds the Lower back without glue.',
    'shelf-side':
      'Push the tabs at both ends of the Lower shelf into the slots in the Lower sides. The slots hold the shelf so it does not drop when clothes are placed on it, without glue.',
    'shelf-back':
      'Push the three tabs on the rear edge of the Lower shelf into the slots in the Lower back until their ends are flush with the outer face.',
    'lip-shelf':
      'Glue the Lower shelf brace flush under the front edge of the Lower shelf with glue along its edge and let it dry before the shelf is fitted. Tabs and slots cannot make the two work as a single beam, so this part uses glue.',
    'side-seam':
      'Push the tabs on the bottom edge of each Upper side into the slots in the top edge of the Lower sides, then press until both edges meet. This joint carries the upper tier, so cut the slots tight.',
    'back-seam':
      'Push the tabs on the bottom edge of the Upper back into the slots in the top edge of the Lower back until flush with its surface.',
    'back-upper-side':
      'Push all four tabs of the Upper back into the slots in both Upper sides until their ends are flush with the outer face.',
    'shelf-upper-side':
      'Push the tabs at both ends of each Upper shelf into the slots in the Upper sides. The slots hold the shelf so it does not drop when clothes are placed on it, without glue.',
    'shelf-upper-back':
      'Push the three tabs on the rear edge of each Upper shelf into the slots in the Upper back until their ends are flush with the outer face.',
    'lip-upper-shelf':
      'Glue the Upper shelf brace flush under the front edge of each Upper shelf with glue along its edge and let it dry before the shelf is fitted. Tabs and slots cannot make the two work as a single beam, so this part uses glue.',
    'top-side':
      'Push the tabs of the Top into the slots in the top edge of both Upper sides until flush. The Top locks both sides so the wardrobe does not wobble.',
  },
  steps: [
    {
      title: 'Prepare the base and lower sides',
      text: 'Glue two layers of cardboard for the Base and let it dry, then cut the slots for both Lower sides. For each Lower side, glue its layers, cut the shape complete with the tabs on the bottom edge, then cut the slots for the Lower back, the Lower shelf and the Upper sides. Sizes and positions are in the Parts list.',
    },
    {
      title: 'Fit the lower back',
      text: 'Cut the Lower back complete with the tabs at both ends. Lay down the Base, then push the tabs of both Lower sides into its slots and lay both down to the sides. Push the tabs of the Lower back into the slots in both Lower sides until flush.',
    },
    {
      title: 'Fit the lower shelf',
      text: 'Glue the layers of the Lower shelf then cut it complete with its tabs. Push its tabs into the slots in the Lower sides and the Lower back, glue the Lower shelf brace under its front edge, then let it dry.',
    },
    {
      title: 'Fit the upper sides and upper back',
      text: 'Glue the layers of both Upper sides and cut their slots. Push the tabs on the bottom edge of each Upper side into the slots in the top edge of the Lower sides. Fit the Upper back with its tabs into the slots in the Upper sides and its bottom tabs into the top edge of the Lower back.',
    },
    {
      title: 'Fit the upper shelves and top',
      text: 'Push both Upper shelves into the slots in the Upper sides and the Upper back, then glue the Upper shelf brace under the front edge of each shelf. Finally push the tabs of the Top into the slots in the top edge of both Upper sides until flush.',
    },
  ],
}
