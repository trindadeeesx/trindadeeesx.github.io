/** ScrollTrigger, registered once, for the modules loaded by whenScrolled. */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { gsap } from './motion';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
