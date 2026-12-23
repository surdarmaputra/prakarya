import type { Localized } from '../locale'

const id = {
  title: 'Kardus saya',
  description: 'Ukuran kardus yang Anda punya.',
  smallest: 'Kardus terkecil',
  largest: 'Kardus terbesar',
  width: 'Lebar (mm)',
  height: 'Tinggi (mm)',
  thickness: 'Tebal (mm)',
  save: 'Simpan',
  errors: {
    positiveInteger: 'Harus bilangan bulat lebih dari 0.',
    widthOverMax: 'Lebar kardus terkecil tidak boleh melebihi lebar kardus terbesar.',
    heightOverMax: 'Tinggi kardus terkecil tidak boleh melebihi tinggi kardus terbesar.',
    thicknessRange: 'Tebal harus bilangan bulat antara 2 dan 15 mm.',
  },
}

const en: typeof id = {
  title: 'My cardboard',
  description: 'The cardboard sizes you have.',
  smallest: 'Smallest cardboard',
  largest: 'Largest cardboard',
  width: 'Width (mm)',
  height: 'Height (mm)',
  thickness: 'Thickness (mm)',
  save: 'Save',
  errors: {
    positiveInteger: 'Must be a whole number greater than 0.',
    widthOverMax: "The smallest cardboard's width cannot exceed the largest cardboard's width.",
    heightOverMax: "The smallest cardboard's height cannot exceed the largest cardboard's height.",
    thicknessRange: 'Thickness must be a whole number from 2 to 15 mm.',
  },
}

export const stockMessages: Localized<typeof id> = { id, en }
