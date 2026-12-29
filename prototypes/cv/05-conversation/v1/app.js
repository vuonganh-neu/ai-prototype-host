const store = window.CVConversation;
const list = document.getElementById('messages');
const template = document.getElementById('message-template');
const composer = document.getElementById('composer');
const question = document.getElementById('question');
const purpose = document.getElementById('purpose');
const handoff = document.getElementById('handoff');
const status = document.getElementById('state');
const feedback = document.getElementById('feedback');
const prompts = {
  vinasoy: [cvText('How did you improve API latency?'), 'At Vinasoy, I reduced a dealer order API from 30 seconds to 3 seconds by addressing N+1 queries, missing indexes and inefficient joins.'],
  telebot: [cvText('How did you design your microservices?'), 'Telebot uses Redis Stream for asynchronous communication and REST for synchronous calls, with outbox, idempotency and retry patterns.'],
  resume: [cvText('What is your professional background?'), 'Vu Vuong Anh has built Java and Spring applications since 2015 in healthcare, finance, insurance, education and telecommunications.'],
};
const labels = {
  assistant: cvText('CV assistant · uses public sources'),
  waiting: cvText('Waiting for the website owner · demo'),
  owner: cvText('Website owner joined · demo'),
};

function redraw() {
  const thread = store.read();
  status.textContent = labels[thread.state];
  handoff.hidden = !CVAccount.authenticated() || thread.state !== 'assistant';
  store.render(list, template, thread);
  list.scrollTop = list.scrollHeight;
}

function addMessage(text, key) {
  const thread = store.read();
  thread.purpose = purpose.value;
  thread.messages.push({author: 'visitor', text});
  if (thread.state === 'assistant') {
    thread.messages.push({
      author: 'ai',
      text: key ? prompts[key][1] : 'I cannot verify that from the public sources available here. You can share the question with the website owner.',
      source: key,
    });
  }
  store.save(thread);
  redraw();
  feedback.textContent = thread.state === 'assistant' ? cvText('Assistant replied.') : cvText('Message added to the demo thread.');
}

composer.hidden = false;
purpose.value = store.read().purpose;
composer.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = question.value.trim();
  if (!text) {
    feedback.textContent = cvText('Enter a message before sending.');
    question.focus();
    return;
  }
  const key = Object.keys(prompts).find((id) => text.toLowerCase().includes(id));
  addMessage(text, key);
  question.value = '';
  question.focus();
});

for (const button of document.querySelectorAll('[data-prompt]')) {
  button.hidden = false;
  button.addEventListener('click', () => addMessage(prompts[button.dataset.prompt][0], button.dataset.prompt));
}

handoff.addEventListener('click', () => {
  const thread = store.read();
  if (!CVAccount.authenticated() || thread.state !== 'assistant') return;
  const text = question.value.trim();
  if (!text && !thread.messages.length) {
    feedback.textContent = cvText('Add a short message before requesting the owner.');
    question.focus();
    return;
  }
  if (text) thread.messages.push({author: 'visitor', text});
  thread.purpose = purpose.value;
  thread.state = 'waiting';
  thread.requestId = 'thread-' + Date.now();
  store.save(thread);
  question.value = '';
  redraw();
  feedback.textContent = cvText('Demo handoff requested. Your prior messages are included.');
  question.focus();
});

window.addEventListener('storage', (event) => {
  if (event.key === store.key) redraw();
});
redraw();

window.addEventListener('cv-account-changed', () => {
  purpose.value = store.read().purpose;
  question.value = '';
  feedback.textContent = '';
  redraw();
});
