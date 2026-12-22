/** ScrollTrigger, registered once, for the modules loaded by whenScrolled. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// The address bar coming and going on phones is not a resize.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };
