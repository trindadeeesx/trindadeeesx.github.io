/**
 * Order pipeline diagram: plays the path an order takes through the services for each
 * scenario (approved, flaky gateway, gateway down), lighting the node involved at each step.
 */
import { format, logLine, wait } from './demo-log';

type Node = 'order' | 'queue' | 'payment' | 'retry' | 'dlq';
type Step = [Node, string, ('ok' | 'err')?];

interface Steps {
	placed: string;
	published: string;
	timeout: string;
	wait: string;
	approved: string;
	approvedAfter: string;
	completed: string;
	paid: string;
	dead: string;
	pending: string;
}

const STEP_MS = 750;

function setup(root: HTMLElement, log: HTMLElement) {
	const s = JSON.parse(root.dataset.steps ?? '{}') as Steps;
	const nodes = root.querySelectorAll<HTMLElement>('[data-step]');
	const buttons = root.querySelectorAll<HTMLButtonElement>('[data-scenario]');

	const failed = (attempt: number, delay: string): Step[] => [
		['payment', format(s.timeout, { n: attempt }), 'err'],
		['retry', format(s.wait, { d: delay })],
	];
	const settled = (approved: string): Step[] => [
		['payment', approved, 'ok'],
		['queue', s.completed],
		['order', s.paid, 'ok'],
	];
	const scenarios: Record<string, Step[]> = {
		ok: settled(s.approved),
		flaky: [...failed(1, '1s'), ...failed(2, '5s'), ...settled(s.approvedAfter)],
		down: [
			...failed(1, '1s'),
			...failed(2, '5s'),
			...failed(3, '25s'),
			['payment', format(s.timeout, { n: 4 }), 'err'],
			['dlq', s.dead, 'err'],
			['order', s.pending],
		],
	};

	async function play(name: string) {
		buttons.forEach((button) => (button.disabled = true));
		log.replaceChildren();
		const steps: Step[] = [['order', s.placed], ['queue', s.published], ...(scenarios[name] ?? [])];
		for (const [node, text, kind] of steps) {
			nodes.forEach((el) => el.classList.toggle('on', el.dataset.step === node));
			logLine(log, text, kind);
			await wait(STEP_MS);
		}
		buttons.forEach((button) => (button.disabled = false));
	}

	buttons.forEach((button) =>
		button.addEventListener('click', () => void play(button.dataset.scenario ?? 'ok')),
	);
}

const root = document.querySelector<HTMLElement>('[data-pipeline-demo]');
const log = root?.querySelector<HTMLElement>('.log');
if (root && log) setup(root, log);
