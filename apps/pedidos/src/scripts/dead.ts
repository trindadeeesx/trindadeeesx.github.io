// "Mensagens com erro": GET /dead-letters on both services, and the replay button of each queue.
import { $, el, say, whenShown } from '@trindade/api-console/dom';
import { api, call } from '../lib/api/client';
import { isOutage, setOutage } from '../lib/api/mock';
import { ORDERS, PAYMENTS, type QueueDeadLetters, type ReplayResult } from '../lib/api/types';
import { clock, explain } from '../lib/words';
import { follow } from './order';

const queues = $('[data-queues]');
const template = $<HTMLTemplateElement>('[data-queue-template]');
const answer = $('[data-dead-answer]');
const outage = $<HTMLInputElement>('[data-outage]');
const outageBox = $('[data-outage-box]');

function render(service: string, queue: QueueDeadLetters): HTMLElement {
	const block = template.content.firstElementChild?.cloneNode(true) as HTMLElement;
	$('[data-queue-name]', block).textContent = queue.deadLetterQueue;
	$('[data-queue-count]', block).textContent =
		`${String(queue.count)} ${queue.count === 1 ? 'mensagem' : 'mensagens'} · consumida por ${service === PAYMENTS ? 'payment-service' : 'order-service'}`;
	$('[data-letters]', block).replaceChildren(
		...queue.messages.map((letter) =>
			el(
				'li',
				{},
				`${letter.error} (${String(letter.attempts)} tentativas, ${clock(letter.failedAt)})`,
				el('small', {}, `${letter.type} · ${letter.errorType} · ${letter.body}`),
			),
		),
	);
	const replay = $<HTMLButtonElement>('[data-replay]', block);
	replay.disabled = queue.count === 0;
	replay.addEventListener('click', () => {
		void (async () => {
			try {
				const result = await call<ReplayResult>(
					'POST',
					`/api/v1/dead-letters/${queue.queue}/replay`,
					{ service },
				);
				say(
					answer,
					`${String(result.replayed)} ${result.replayed === 1 ? 'mensagem voltou' : 'mensagens voltaram'} pra fila ${result.queue}. Acompanhe na primeira aba.`,
					'ok',
				);
				await load();
				void follow();
			} catch (error) {
				say(answer, explain(error));
			}
		})();
	});
	return block;
}

async function load(): Promise<void> {
	outageBox.hidden = !api.isSimulated();
	outage.checked = isOutage();
	try {
		const [payments, orders] = await Promise.all([
			call<QueueDeadLetters[]>('GET', '/api/v1/dead-letters', { service: PAYMENTS }),
			call<QueueDeadLetters[]>('GET', '/api/v1/dead-letters', { service: ORDERS }),
		]);
		queues.replaceChildren(
			...payments.map((q) => render(PAYMENTS, q)),
			...orders.map((q) => render(ORDERS, q)),
		);
	} catch (error) {
		say(answer, explain(error));
	}
}

outage.addEventListener('change', () => {
	setOutage(outage.checked);
	say(
		answer,
		outage.checked
			? 'Gateway fora do ar de novo pro tok_down.'
			: 'Gateway de volta. Agora reprocesse a fila pra cobrar os pedidos parados.',
		'ok',
	);
});

whenShown('erros', () => void load());
