// Demo forms send nothing: on submit they show the confirmation message
// (an element styled to appear under `form.is-sent`) and clear the fields.
// Mark the form with data-demo-form and import this from a component:
//   <script>import '@trindade/ui/scripts/demo-form';</script>
for (const form of document.querySelectorAll<HTMLFormElement>('form[data-demo-form]')) {
	form.addEventListener('submit', (event) => {
		event.preventDefault();
		form.classList.add('is-sent');
		form.reset();
	});
}
