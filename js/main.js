import { AeroCraftCursor } from './AeroCraftCursor.js';
import { AeroThrusterEffect } from './AeroThrusterEffect.js';

const year = document.getElementById('year');
year.textContent = new Date().getFullYear();
new AeroCraftCursor();
new AeroThrusterEffect();

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
if (menu && nav) {
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menu.setAttribute('aria-expanded', 'false');
    });
  });
}

const reveal = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      reveal.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.discipline,.feature-project,.project-card,.design-card,.lab-layout,.timeline-item,.skill-group,.resume-grid,.contact-section').forEach((element) => {
  element.classList.add('reveal-item');
  reveal.observe(element);
});

document.querySelectorAll('.filter-button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-button').forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');
    const filter = button.dataset.filter;
    document.querySelectorAll('.design-card').forEach((card) => {
      const categories = card.dataset.category.split(' ');
      card.classList.toggle('is-hidden', filter !== 'all' && !categories.includes(filter));
    });
  });
});

const modal = document.querySelector('.project-modal');
const modalTitle = document.getElementById('modal-title');
const modalDescription = document.getElementById('modal-description');
let lastFocused;
document.querySelectorAll('.design-card[data-title]').forEach((card) => {
  card.addEventListener('click', () => {
    lastFocused = document.activeElement;
    modalTitle.textContent = card.dataset.title;
    modalDescription.textContent = card.dataset.description;
    modal.hidden = false;
    modal.querySelector('.modal-close').focus();
  });
});
function closeModal() {
  modal.hidden = true;
  if (lastFocused) lastFocused.focus();
}
modal.querySelectorAll('[data-close-modal]').forEach((element) => element.addEventListener('click', closeModal));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modal.hidden) closeModal();
});

const labData = {
  chamber: { title: '01 / Chamber', copy: 'The chamber is the high-pressure region upstream of the convergent section. In this illustration it establishes the entry condition for the nozzle profile.' },
  throat: { title: '02 / Throat', copy: 'The throat is the minimum-area section. It is the transition point between the convergent and divergent regions in this educational profile.' },
  exit: { title: '03 / Exit', copy: 'The exit section expands the flow path. Its area ratio is one of the design variables considered in nozzle performance studies.' }
};
const labTitle = document.getElementById('lab-title');
const labCopy = document.getElementById('lab-copy');
document.querySelectorAll('.design-image img').forEach((image) => {
  const markBroken = () => image.closest('.design-image').classList.add('is-broken');
  image.addEventListener('error', markBroken);
  if (image.complete && image.naturalWidth === 0) markBroken();
});
document.querySelectorAll('[data-part]').forEach((item) => {
  item.addEventListener('mouseenter', () => activateLab(item.dataset.part));
  item.addEventListener('focus', () => activateLab(item.dataset.part));
  item.addEventListener('click', () => activateLab(item.dataset.part));
});
function activateLab(part) {
  const data = labData[part];
  if (!data) return;
  document.querySelectorAll('.lab-hotspot').forEach((item) => item.classList.toggle('is-active', item.dataset.part === part));
  labTitle.textContent = data.title;
  labCopy.textContent = data.copy;
}
