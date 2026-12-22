// The answer is the position in the list. JavaScript starts counting at 0.
const questions = [
  {
    text: 'You have 30 seconds left and just found page two. You are…',
    choices: ['Cooking', 'Cooked', 'A professional time traveller'],
    answer: 1,
    why: '“Cooked” means you’re in trouble. Good luck with page two.'
  },
  {
    text: 'Your friend says “Lock in.” What do you do?',
    choices: ['Focus on the task', 'Lock the classroom door', 'Change your password'],
    answer: 0,
    why: 'Time to focus. The group project is still a blank document.'
  },
  {
    text: '“I got full marks, no cap.” What are they saying?',
    choices: ['They lost a hat', 'They guessed every answer', 'They’re telling the truth'],
    answer: 2,
    why: '“No cap” means “for real.” The hat is irrelevant.'
  },
  {
    text: 'You trip on stage and turn it into a cartwheel. What did you just gain?',
    choices: ['Extra storage', 'Aura points', 'A second lunch break'],
    answer: 1,
    why: 'You looked cool doing it. That’s at least +67 aura.'
  },
  {
    text: 'The teacher asks for the number after 66. How does the 67 Club say it?',
    choices: ['SIX SEVEN!', 'Sixty-seven, very calmly', 'Six point seven'],
    answer: 0,
    why: 'Six seven! Bonus points in spirit for doing the hand gesture.'
  }
];

const counter = document.querySelector('#counter');
const question = document.querySelector('#question');
const options = document.querySelector('#options');
const feedback = document.querySelector('#feedback');
const next = document.querySelector('#next');
const bird = document.querySelector('#bird');
let index = 0;
let score = 0;

function showQuestion() {
  const item = questions[index];
  counter.textContent = 'Question ' + (index + 1) + ' / ' + questions.length;
  question.textContent = item.text;
  options.replaceChildren();
  feedback.textContent = '';
  next.hidden = true;

  item.choices.forEach((choice, position) => {
    const button = document.createElement('button');
    button.textContent = choice;
    button.addEventListener('click', () => checkAnswer(position));
    options.append(button);
  });
}

function checkAnswer(position) {
  const item = questions[index];
  const correct = position === item.answer;
  if (correct) score++;

  for (const button of options.children) button.disabled = true;
  options.children[position].className = 'wrong';
  options.children[item.answer].className = 'right';
  feedback.textContent = (correct ? 'Correct! ' : 'Answer: ' + item.choices[item.answer] + '. ') + item.why;
  next.textContent = index === questions.length - 1 ? 'See results →' : 'Next question →';
  next.hidden = false;
  next.focus();
}

function showResults() {
  counter.textContent = 'Score: ' + score + ' / ' + questions.length;
  question.textContent = score === questions.length ? 'Certified brainrot.' :
    score >= 3 ? 'You’re cooking!' : 'Time to lock in.';
  bird.src = 'kickflip.png';
  bird.alt = 'The pigeon celebrates with a kickflip';
  options.replaceChildren();
  feedback.textContent = score === questions.length ?
    'You’re fluent in pigeon. Please go outside.' : 'Study the slang dictionary and give it another go.';
  next.textContent = 'Try again ↻';
}

next.addEventListener('click', () => {
  index++;
  if (index > questions.length) {
    index = 0;
    score = 0;
    bird.src = 'exam.png';
    bird.alt = 'A pigeon sweating over an exam';
  }
  if (index === questions.length) showResults();
  else showQuestion();
  question.focus();
});

showQuestion();
