const dataUrl = new URL('./portfolio.json', window.location.href);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[character]);

const projectGrid = document.querySelector('#project-grid');

function renderProjects(projects) {
  projectGrid.innerHTML = projects.map((project, index) => `
    <article class="project-card reveal">
      <div class="project-image-wrap"><img class="project-image" src="${escapeHtml(project.image)}" alt="${escapeHtml(project.alt)}" loading="lazy" /></div>
      <div class="project-meta"><h3 class="project-title">${escapeHtml(project.title)}</h3><span class="project-year">${escapeHtml(project.year)}</span></div>
      <p class="project-description">${escapeHtml(project.description)}</p>
      <div class="project-links">${project.links.map((link) => `<a class="project-link" href="${escapeHtml(link.url)}">${escapeHtml(link.label)} <span aria-hidden="true">↗</span></a>`).join('')}</div>
    </article>
  `).join('');
}

function renderExperience(items) {
  document.querySelector('#experience-list').innerHTML = items.map((item) => `
    <article class="experience-item reveal">
      <div><div class="experience-company">${escapeHtml(item.company)}</div><div class="experience-role">${escapeHtml(item.position)}</div></div>
      <p class="experience-description">${escapeHtml(item.description)}</p>
      <span class="experience-period">${escapeHtml(item.period)}</span>
    </article>
  `).join('');
}

function renderEducation(items) {
  document.querySelector('#education-list').innerHTML = items.map((item) => `
    <div class="education-item">
      <div><div class="education-institution">${escapeHtml(item.institution)}</div><div class="education-qualification">${escapeHtml(item.qualification)}</div></div>
      <span class="education-period">${escapeHtml(item.period)}</span>
    </div>
  `).join('');
}

function renderSocials(items) {
  document.querySelector('#social-links').innerHTML = items.map((item) => `
    <a href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">${escapeHtml(item.label)} ↗</a>
  `).join('');
}

function setupInteractions() {
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('#main-nav');
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mainNav.classList.toggle('is-open', !isOpen);
  });
  mainNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      mainNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    }
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((item) => revealObserver.observe(item));
}

async function init() {
  try {
    const response = await fetch(dataUrl);
    if (!response.ok) throw new Error(`Portfolio data request failed: ${response.status}`);
    const portfolio = await response.json();

    document.title = `${portfolio.name} — ${portfolio.title}`;
    document.querySelector('meta[name="description"]').content = portfolio.intro;
    document.querySelector('#hero-title').innerHTML = `<span class="hero-name">${escapeHtml(portfolio.name.split(' ')[0])}</span><span class="hero-role">${escapeHtml(portfolio.title)}</span>`;
    document.querySelector('#availability').textContent = portfolio.availability;
    document.querySelector('#hero-intro').textContent = portfolio.intro;
    document.querySelector('#portrait').src = portfolio.portrait;
    document.querySelector('#portrait').alt = `Portrait of ${portfolio.name}`;
    document.querySelector('#location').textContent = portfolio.location;
    document.querySelector('#current-year').textContent = new Date().getFullYear();
    document.querySelector('#footer-year').textContent = new Date().getFullYear();
    document.querySelector('#about-title').textContent = portfolio.aboutHeadline;
    document.querySelector('#about-copy').textContent = portfolio.about;
    document.querySelector('#contact-note').textContent = portfolio.contact.note;
    const email = document.querySelector('#contact-email');
    email.href = `mailto:${portfolio.contact.email}`;
    email.textContent = portfolio.contact.email;

    renderProjects(portfolio.projects);
    renderExperience(portfolio.experience);
    renderEducation(portfolio.education);
    renderSocials(portfolio.socials);
    setupInteractions();
  } catch (error) {
    console.error(error);
    document.querySelector('main').innerHTML = '<p class="load-error">Portfolio content could not be loaded. Open this site through a local web server and try again.</p>';
  }
}

init();
