const SCROLL_TOP_POINT = 300;
const NAV_CHANGE_POINT = 60;
const GITHUB_USER = 'gippm00';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const header = document.querySelector('.header');
const navMenu = document.querySelector('.nav-menu');
const hamburger = document.querySelector('.hamburger');
const themeToggle = document.querySelector('.theme-toggle');
const scrollTopBtn = document.querySelector('.scroll-top');
const projectList = document.querySelector('.project-list');
const contactForm = document.querySelector('.contact-form');
const successMessage = document.querySelector('.success-message');

hamburger.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('active');
  hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  hamburger.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
    navMenu.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', '메뉴 열기');
  });
});

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  scrollTopBtn.classList.toggle('show', y > SCROLL_TOP_POINT);
  header.classList.toggle('scrolled', y > NAV_CHANGE_POINT);
});

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

let theme = localStorage.getItem('theme') || 'light';

const renderTheme = () => {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === 'dark' ? '라이트 모드' : '다크 모드';
  themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
};

renderTheme();

themeToggle.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', theme);
  renderTheme();
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.reveal').forEach((section) => {
  revealObserver.observe(section);
});

const rules = {
  name: (value) => (value.trim() === '' ? '이름을 입력해 주세요.' : ''),
  email: (value) => {
    if (value.trim() === '') return '이메일을 입력해 주세요.';
    if (!EMAIL_PATTERN.test(value.trim())) {
      return '이메일 형식이 맞지 않아요. 예) hello@example.com';
    }
    return '';
  },
  message: (value) => (value.trim() === '' ? '메시지를 입력해 주세요.' : ''),
};

const checkField = (input) => {
  const error = rules[input.name](input.value);
  const group = input.closest('.form-group');
  group.classList.toggle('invalid', error !== '');
  input.setAttribute('aria-invalid', error !== '' ? 'true' : 'false');
  group.querySelector('.error-message').textContent = error;
  return error === '';
};

contactForm.addEventListener('input', (event) => {
  checkField(event.target);
  successMessage.textContent = '';
});

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mzegyowk';

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const { name, email, message } = contactForm.elements;
  const fields = [name, email, message];
  const results = fields.map(checkField);
  if (!results.every(Boolean)) {
    fields[results.indexOf(false)].focus();
    return;
  }
  const submitButton = contactForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  successMessage.textContent = '메시지를 보내는 중이에요...';
  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: name.value.trim(),
        email: email.value.trim(),
        message: message.value.trim(),
      }),
    });
    if (!response.ok) throw new Error('전송 실패');
    successMessage.textContent = `${name.value}님, 메시지가 잘 전송되었어요!`;
    contactForm.reset();
  } catch {
    successMessage.textContent = '전송에 실패했어요. 잠시 후 다시 시도해 주세요.';
  } finally {
    submitButton.disabled = false;
  }
});

let projectState = { status: 'loading', repos: [], errorMessage: '' };

const createCard = ({ name, description, language, html_url }) => `
  <article class="card">
    <h3>${name}</h3>
    <p>${description || '아직 설명이 없어요.'}</p>
    <span class="card-lang">${language || '기타'}</span>
    <a href="${html_url}" target="_blank" rel="noopener">GitHub에서 보기 →</a>
  </article>
`;

const renderProjects = () => {
  const { status, repos, errorMessage } = projectState;
  if (status === 'loading') {
    projectList.innerHTML = `
      <div class="status">
        <div class="spinner"></div>
        <p>프로젝트를 불러오는 중이에요...</p>
      </div>
    `;
  } else if (status === 'error') {
    projectList.innerHTML = `
      <div class="status">
        <p>${errorMessage || '프로젝트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}</p>
        <button class="retry-btn" type="button">다시 시도</button>
      </div>
    `;
  } else if (status === 'empty') {
    projectList.innerHTML = `
      <div class="status">
        <p>표시할 프로젝트가 없습니다.</p>
      </div>
    `;
  } else {
    projectList.innerHTML = repos.map(createCard).join('');
  }
};

const setProjectState = (nextState) => {
  projectState = { ...projectState, ...nextState };
  renderProjects();
};

const fetchProjects = async () => {
  setProjectState({ status: 'loading', repos: [], errorMessage: '' });
  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated`
    );
    if (response.status === 403) {
      throw new Error('GitHub API 요청 한도를 넘었어요. 잠시 뒤에 다시 시도해 주세요.');
    }
    if (!response.ok) {
      throw new Error(`프로젝트를 불러오지 못했어요. (오류 코드 ${response.status})`);
    }
    const data = await response.json();
    const repos = data.filter((repo) => !repo.fork);
    setProjectState({
      status: repos.length === 0 ? 'empty' : 'success',
      repos,
      errorMessage: '',
    });
  } catch (error) {
    console.error(error);
    const isNetworkError = error instanceof TypeError;
    setProjectState({
      status: 'error',
      repos: [],
      errorMessage: isNetworkError
        ? '네트워크 연결을 확인한 뒤 다시 시도해 주세요.'
        : error.message,
    });
  }
};

projectList.addEventListener('click', (event) => {
  if (event.target.classList.contains('retry-btn')) {
    fetchProjects();
  }
});

fetchProjects();
