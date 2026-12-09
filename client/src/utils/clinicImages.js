// Curated health & clinic images from Unsplash.
export const CLINIC_IMAGES = [
  'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&q=80&w=800',
];

// Deterministic hash so the same clinic always gets the same image.
export function getClinicImage(clinic) {
  if (!clinic || !clinic._id) return CLINIC_IMAGES[0];
  let hash = 0;
  for (let i = 0; i < clinic._id.length; i++) {
    hash = clinic._id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CLINIC_IMAGES[Math.abs(hash) % CLINIC_IMAGES.length];
}
