document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // 2. Copy Code Snippets
  document.querySelectorAll('.copy-snippet-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-target');
      const codeEl = document.getElementById(targetId);
      if (!codeEl) return;

      try {
        await navigator.clipboard.writeText(codeEl.textContent.trim());
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => (btn.textContent = originalText), 1500);
      } catch (err) {
        console.error('Copy failed:', err);
      }
    });
  });

  // 3. Interactive Resource Cards (Click Users / Products / Posts / Recipes -> Opens Live API Endpoints Modal!)
  const modalBackdrop = document.getElementById('apiModalBackdrop');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalTitle = document.getElementById('modalTitle');
  const modalTabs = document.getElementById('modalEndpointTabs');
  const modalUrlEl = document.getElementById('modalEndpointUrl');
  const modalOpenRawBtn = document.getElementById('modalOpenRawBtn');
  const modalCopyBtn = document.getElementById('modalCopyBtn');
  const modalJsonOutput = document.getElementById('modalJsonOutput');
  const modalFullDocsLink = document.getElementById('modalFullDocsLink');

  const resourceEndpoints = {
    users: [
      { label: 'GET /api/users', url: '/api/users' },
      { label: 'GET /api/users/1', url: '/api/users/1' },
      { label: 'GET /api/users?limit=2', url: '/api/users?limit=2' }
    ],
    products: [
      { label: 'GET /api/products', url: '/api/products' },
      { label: 'GET /api/products/1', url: '/api/products/1' },
      { label: 'GET /api/products?limit=2', url: '/api/products?limit=2' }
    ],
    posts: [
      { label: 'GET /api/posts', url: '/api/posts' },
      { label: 'GET /api/posts/1', url: '/api/posts/1' },
      { label: 'GET /api/posts?limit=2', url: '/api/posts?limit=2' }
    ],
    recipes: [
      { label: 'GET /api/recipes', url: '/api/recipes' },
      { label: 'GET /api/recipes/1', url: '/api/recipes/1' },
      { label: 'GET /api/recipes?limit=2', url: '/api/recipes?limit=2' }
    ]
  };

  async function loadEndpointInModal(endpointUrl) {
    const fullUrl = `${window.location.origin}${endpointUrl}`;
    modalUrlEl.textContent = fullUrl;
    modalOpenRawBtn.href = endpointUrl;
    modalJsonOutput.textContent = 'Fetching live JSON from server...';

    try {
      const response = await fetch(endpointUrl);
      const data = await response.json();
      modalJsonOutput.textContent = JSON.stringify(data, null, 2);
    } catch (error) {
      modalJsonOutput.textContent = JSON.stringify({ error: 'Failed to load API response' }, null, 2);
    }
  }

  function openResourceModal(resource) {
    const endpoints = resourceEndpoints[resource];
    if (!endpoints || !modalBackdrop) return;

    const capitalized = resource.charAt(0).toUpperCase() + resource.slice(1);
    modalTitle.textContent = `${capitalized} API Endpoints`;
    modalFullDocsLink.href = `/docs#${resource}`;
    modalTabs.innerHTML = '';

    endpoints.forEach((ep, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `endpoint-tab-btn ${idx === 0 ? 'active' : ''}`;
      btn.textContent = ep.label;
      btn.addEventListener('click', () => {
        modalTabs.querySelectorAll('.endpoint-tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        loadEndpointInModal(ep.url);
      });
      modalTabs.appendChild(btn);
    });

    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    loadEndpointInModal(endpoints[0].url);
  }

  document.querySelectorAll('.resource-card').forEach((card) => {
    const handleActivate = () => {
      const resource = card.getAttribute('data-resource');
      openResourceModal(resource);
    };
    card.addEventListener('click', handleActivate);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleActivate();
      }
    });
  });

  if (closeModalBtn && modalBackdrop) {
    closeModalBtn.addEventListener('click', () => {
      modalBackdrop.classList.remove('open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
    });
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        modalBackdrop.classList.remove('open');
        modalBackdrop.setAttribute('aria-hidden', 'true');
      }
    });
  }

  if (modalCopyBtn) {
    modalCopyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(modalUrlEl.textContent);
        modalCopyBtn.textContent = 'Copied!';
        setTimeout(() => (modalCopyBtn.textContent = 'Copy URL'), 1500);
      } catch (err) {
        console.error(err);
      }
    });
  }

  // 4. Interactive "Run Live" buttons on /docs page
  document.querySelectorAll('.btn-try-live').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const endpoint = btn.getAttribute('data-endpoint');
      const outputId = btn.getAttribute('data-output');
      const outputEl = document.getElementById(outputId);
      if (!endpoint || !outputEl) return;

      const originalLabel = btn.textContent;
      btn.textContent = 'Running...';
      try {
        const res = await fetch(endpoint);
        const json = await res.json();
        outputEl.textContent = JSON.stringify(json, null, 2);
      } catch (err) {
        outputEl.textContent = '// Error fetching endpoint';
      } finally {
        btn.textContent = originalLabel;
      }
    });
  });
});
