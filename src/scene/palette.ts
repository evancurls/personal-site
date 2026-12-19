export type SceneLight = 'noon' | 'sunset' | 'midnight'
export const sceneLights: { value: SceneLight; label: string; description: string }[] = [
  { value: 'noon', label: 'Noon', description: 'Winter sun over the gorge.' },
  { value: 'sunset', label: 'Sunset', description: 'Last light on stone and snow.' },
  { value: 'midnight', label: 'Midnight', description: 'Moonlight in the alpine forest.' },
]
