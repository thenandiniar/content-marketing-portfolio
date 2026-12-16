const reelIds = [
  'DX4QreOsVV4', 'DX1t2EVs3bc', 'DXoxH0kCBr4',
  'DXmUWEGjO0i', 'DXj6yCYjH4t', 'DXhdIGyDIQm',
  'DXeszB-jO00', 'DXcB3-IjEhk', 'DXZmODVDD5x',
];

const player = document.querySelector('#player');
const frame = document.querySelector('#frame');
const original = document.querySelector('#original');
const gallery = document.querySelector('#reels');

function reelUrl(id) {
  return 'https://www.instagram.com/reel/' + id + '/';
}

for (const [index, id] of reelIds.entries()) {
  const card = document.createElement('article');
  card.className = 'reel';
  const title = document.createElement('h3');
  title.textContent = 'Instagram reel ' + (index + 1);
  const play = document.createElement('button');
  play.className = 'button outline';
  play.type = 'button';
  play.dataset.reel = id;
  play.textContent = 'Play reel';
  play.setAttribute('aria-label', 'Play Instagram reel ' + (index + 1));
  const link = document.createElement('a');
  link.href = reelUrl(id);
  link.textContent = 'Open on Instagram';
  card.append(title, play, link);
  gallery.append(card);
}

for (const button of document.querySelectorAll('[data-reel]')) {
  button.addEventListener('click', () => {
    original.href = reelUrl(button.dataset.reel);
    frame.src = original.href + 'embed/';
    player.showModal();
  });
}

player.addEventListener('close', () => frame.removeAttribute('src'));
