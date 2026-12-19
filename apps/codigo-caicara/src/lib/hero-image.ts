import { getImage } from 'astro:assets';
import classPhoto from '../assets/images/turma.jpg';

/** Faint class photo behind the hero, as webp. */
export const heroImage = await getImage({ src: classPhoto, format: 'webp' });
