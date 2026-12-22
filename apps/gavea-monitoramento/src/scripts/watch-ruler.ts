// Puts the orange marker of the 24-hour ruler on the current time in Peruíbe and says which shift
// is on watch. Updates every minute while the page is open.
const ruler = document.querySelector<HTMLElement>('[data-watch-ruler]');
const marker = ruler?.querySelector<HTMLElement>('[data-watch-now]');
const statusLine = ruler?.querySelector<HTMLElement>('[data-watch-status]');
const clock = new Intl.DateTimeFormat('pt-BR', {
	timeZone: 'America/Sao_Paulo',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23',
});
const SHIFTS = [
	{ name: 'Madrugada', phrase: 'o turno da madrugada' },
	{ name: 'Dia', phrase: 'o turno do dia' },
	{ name: 'Noite', phrase: 'o turno da noite' },
];

function show(): void {
	if (!ruler || !marker || !statusLine) return;
	const [hour = 0, minute = 0] = clock.format(new Date()).split(':').map(Number);
	const shift = SHIFTS[Math.floor(hour / 8)];
	if (!shift) return;
	marker.style.setProperty('--now', String((hour + minute / 60) / 24));
	marker.hidden = false;
	const time = `${hour}h${minute ? String(minute).padStart(2, '0') : ''}`;
	statusLine.textContent = `Agora são ${time}: quem está na gávea é ${shift.phrase}.`;
	for (const item of ruler.querySelectorAll<HTMLElement>('[data-shift]')) {
		item.toggleAttribute('data-current', item.dataset['shift'] === shift.name);
	}
}

show();
setInterval(show, 60_000);
