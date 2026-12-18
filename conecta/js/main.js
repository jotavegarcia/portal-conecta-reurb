/*
 * ==============================================================
 * LEGALIZA REURB — JAVASCRIPT COMPARTILHADO
 * ==============================================================
 *
 * Responsabilidades deste arquivo:
 * - animações de entrada;
 * - acordeão do FAQ;
 * - visibilidade do WhatsApp flutuante;
 * - timelines animadas;
 * - modal de login (interface preparada para autenticação real);
 * - banner e preferências de cookies;
 * - carregamento do Google Analytics somente após consentimento.
 *
 */

"use strict";

/* ==============================================================
   01. CONSTANTES GERAIS
   ============================================================= */

const LEGALIZA_COOKIE_KEY = "legaliza_cookie_consent_v1";
const LEGALIZA_COOKIE_VERSION = "1.0";
const ANALYTICS_MEASUREMENT_IDS = ["G-BTG78QS9EZ", "G-H5PQ0PRXJT"];

/* ==============================================================
   02. HELPERS / FUNÇÕES DE APOIO
   ============================================================= */

/** Retorna true quando o navegador suporta IntersectionObserver. */
function supportsIntersectionObserver() {
  return "IntersectionObserver" in window;
}

/** Cria um elemento a partir de uma string HTML e retorna o primeiro nó. */
function createElementFromHtml(html) {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}

/** Atualiza o estado visual e semântico de uma pergunta do FAQ. */
function setFaqState(item, isOpen) {
  const question = item.querySelector(".faq-question");
  const answer = item.querySelector(".faq-answer");

  item.classList.toggle("active", isOpen);
  question?.setAttribute("aria-expanded", String(isOpen));
  answer?.setAttribute("aria-hidden", String(!isOpen));
}

/** Mantém o foco dentro de um diálogo enquanto ele estiver aberto. */
function trapFocus(dialog, event) {
  if (event.key !== "Tab") return;

  const focusable = Array.from(
    dialog.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), a[href], select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter(
    (element) =>
      !element.hasAttribute("hidden") && element.offsetParent !== null,
  );

  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ==============================================================
   03. ANIMAÇÕES DE ENTRADA / VIBE REVEAL
   ============================================================= */

function initRevealAnimations() {
  const revealElements = document.querySelectorAll(".vibe-reveal");

  if (!revealElements.length) return;

  if (!supportsIntersectionObserver()) {
    revealElements.forEach((element) => element.classList.add("active"));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );

  revealElements.forEach((element) => revealObserver.observe(element));

  window.setTimeout(() => {
    document
      .querySelectorAll(".hero .vibe-reveal")
      .forEach((element) => element.classList.add("active"));
  }, 300);
}

/* ==============================================================
   04. FAQ / ACORDEÃO
   ============================================================= */

function initFaqAccordion() {
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));

  if (!faqItems.length) return;

  const toggleFaqItem = (item) => {
    const willOpen = !item.classList.contains("active");
    faqItems.forEach((faqItem) => setFaqState(faqItem, false));
    if (willOpen) setFaqState(item, true);
  };

  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");
    if (!question) return;

    question.addEventListener("click", () => toggleFaqItem(item));
    question.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggleFaqItem(item);
    });
  });
}

/* ==============================================================
   05. WHATSAPP FLUTUANTE
   ============================================================= */

function initFloatingWhatsappVisibility() {
  const finalCta = document.querySelector(".final-cta");
  const floatingWhatsapp = document.getElementById("floating-wa");

  if (!finalCta || !floatingWhatsapp || !supportsIntersectionObserver()) return;

  const ctaObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        floatingWhatsapp.classList.toggle("hidden", entry.isIntersecting);
      });
    },
    { threshold: 0.1 },
  );

  ctaObserver.observe(finalCta);
}

/* ==============================================================
   06. TIMELINE VERTICAL — PÁGINA ETAPAS
   ============================================================= */

function initVerticalTimeline() {
  const timelineSteps = Array.from(
    document.querySelectorAll(".step-row-vertical"),
  );
  const progressLine = document.getElementById("progress-line");

  if (!timelineSteps.length || !progressLine) return;

  if (!supportsIntersectionObserver()) {
    timelineSteps.forEach((step) => {
      step.classList.add("active");
      step.querySelector(".step-num-circle")?.classList.add("active");
      step.querySelector(".step-vertical-card")?.classList.add("active");
    });
    progressLine.style.height = "100%";
    return;
  }

  const timelineObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("active");
        entry.target.querySelector(".step-num-circle")?.classList.add("active");
        entry.target
          .querySelector(".step-vertical-card")
          ?.classList.add("active");

        const stepIndex = timelineSteps.indexOf(entry.target);
        const progressPercentage =
          ((stepIndex + 1) / timelineSteps.length) * 100;
        progressLine.style.height = `${progressPercentage}%`;
      });
    },
    { threshold: 0.6 },
  );

  timelineSteps.forEach((step) => timelineObserver.observe(step));
}

/* ==============================================================
   07. TIMELINE HORIZONTAL — PÁGINA METODOLOGIA
   ============================================================= */

function initHorizontalTimeline() {
  const processSection = document.getElementById("processo");
  const processFill = document.getElementById("process-line-fill");
  const nodes = [1, 2, 3, 4]
    .map((number) => document.getElementById(`node-${number}`))
    .filter(Boolean);

  if (!processSection || !processFill) return;

  const activateTimeline = () => {
    processFill.style.width = "100%";

    nodes.forEach((node, index) => {
      window.setTimeout(
        () => {
          node.classList.add("active");
        },
        index * 400 + 200,
      );
    });
  };

  if (!supportsIntersectionObserver()) {
    activateTimeline();
    return;
  }

  const processObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        activateTimeline();
        processObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.3 },
  );

  processObserver.observe(processSection);
}

/* ==============================================================
   08. PORTAL DE ACESSO — MODAL DE LOGIN
   ============================================================= */

function buildLoginModal() {
  if (document.getElementById("login-modal")) return;

  const modal = createElementFromHtml(`
        <div class="access-modal" id="login-modal" aria-hidden="true">
            <div class="access-modal__backdrop" data-login-close></div>
            <section class="access-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="login-modal-title" tabindex="-1">
                <button class="access-modal__close" type="button" data-login-close aria-label="Fechar janela de acesso">
                    <i class="ri-close-line" aria-hidden="true"></i>
                </button>

                <div class="access-modal__brand">
                    <span class="access-modal__eyebrow">PORTAL LEGALIZA REURB</span>
                    <h2 id="login-modal-title">Acesse sua conta</h2>
                    <p>Informe seus dados de acesso para continuar.</p>
                </div>

                <!-- PAINEL DO CLIENTE (Padrão) -->
                <div class="access-panel" id="panel-cliente" role="tabpanel" data-login-panel="cliente">
                    <form class="access-form" id="client-login-form" novalidate>
                        <label for="client-login">CPF</label>
                        <div class="access-field">
                            <i class="ri-user-3-line" aria-hidden="true"></i>
                            <input id="client-login" name="login" type="text" inputmode="numeric" autocomplete="username" placeholder="Digite seu CPF" required>
                        </div>

                        <label for="client-password">Senha</label>
                        <div class="access-field">
                            <i class="ri-lock-2-line" aria-hidden="true"></i>
                            <input id="client-password" name="password" type="password" autocomplete="current-password" placeholder="Digite sua senha" required>
                            <button class="access-password-toggle" type="button" data-password-toggle="client-password" aria-label="Mostrar senha">
                                <i class="ri-eye-line" aria-hidden="true"></i>
                            </button>
                        </div>

                        <button class="access-submit" type="submit">Entrar</button>
                        <button class="access-forgot" type="button" data-forgot-password>Esqueci minha senha</button>
                    </form>
                </div>

                <!-- PAINEL ADMINISTRATIVO / CORPORATIVO (Oculto inicialmente) -->
                <div class="access-panel" id="panel-funcionario" role="tabpanel" data-login-panel="funcionario" hidden>
                    <form class="access-form" id="employee-login-form" novalidate>
                        <label for="employee-login">E-mail corporativo</label>
                        <div class="access-field">
                            <i class="ri-mail-line" aria-hidden="true"></i>
                            <input id="employee-login" name="login" type="email" autocomplete="username" placeholder="nome@legalizareurb.com.br" required>
                        </div>

                        <label for="employee-password">Senha</label>
                        <div class="access-field">
                            <i class="ri-lock-2-line" aria-hidden="true"></i>
                            <input id="employee-password" name="password" type="password" autocomplete="current-password" placeholder="Digite sua senha" required>
                            <button class="access-password-toggle" type="button" data-password-toggle="employee-password" aria-label="Mostrar senha">
                                <i class="ri-eye-line" aria-hidden="true"></i>
                            </button>
                        </div>

                        <button class="access-submit" type="submit">Entrar na Gestão</button>
                        <button class="access-forgot" type="button" data-forgot-password>Esqueci minha senha</button>
                    </form>
                </div>

                <!-- ÁREA INFERIOR (ACESSO CORPORATIVO) -->
                <div class="access-modal__corporative">
                    <button class="access-modal__admin" type="button" id="toggle-admin-access">
                        <i class="ri-building-line"></i> 
                        <span>Acesso Corporativo</span>
                    </button>
                 </div>
                       
                    <p class="access-modal__privacy">
                        Seus dados serão tratados conforme nossa <a href="./privacidade.html">Política de Privacidade</a>.
                    </p>
                <div class="access-message" id="login-message" role="status" aria-live="polite"></div>
            </section>
        </div>
    `);

  document.body.appendChild(modal);

  // Lógica para alternar entre login de cliente e login corporativo
  const adminToggle = modal.querySelector("#toggle-admin-access");
  const panelCliente = modal.querySelector("#panel-cliente");
  const panelFuncionario = modal.querySelector("#panel-funcionario");

  adminToggle.addEventListener("click", (e) => {
    e.preventDefault();
    const isClientVisible = !panelCliente.hidden;

    if (isClientVisible) {
      panelCliente.hidden = true;
      panelFuncionario.hidden = false;
      adminToggle.innerHTML =
        '<i class="ri-user-line" aria-hidden="true"></i> Voltar para Acesso do Cliente';
    } else {
      panelCliente.hidden = false;
      panelFuncionario.hidden = true;
      adminToggle.innerHTML =
        '<i class="ri-building-line" font-size: 1rem;" aria-hidden="true"></i> Acesso Corporativo';
    }
  });
}

function initLoginModal() {
  buildLoginModal();

  const modal = document.getElementById("login-modal");
  const dialog = modal?.querySelector(".access-modal__dialog");
  const triggers = document.querySelectorAll("[data-login-trigger]");
  const closeButtons = modal?.querySelectorAll("[data-login-close]") ?? [];
  const tabs = modal?.querySelectorAll("[data-login-tab]") ?? [];
  const panels = modal?.querySelectorAll("[data-login-panel]") ?? [];
  const message = document.getElementById("login-message");
  let lastFocusedElement = null;

  if (!modal || !dialog) return;

  const openModal = () => {
    lastFocusedElement = document.activeElement;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    window.setTimeout(() => dialog.focus(), 0);
  };

  const closeModal = () => {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (message) message.textContent = "";
    lastFocusedElement?.focus?.();
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openModal();
    });
  });

  closeButtons.forEach((button) =>
    button.addEventListener("click", closeModal),
  );

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.loginTab;
      tabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.loginPanel !== target;
      });
      if (message) message.textContent = "";
    });
  });

  modal.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      if (!input) return;
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      button.setAttribute(
        "aria-label",
        showing ? "Mostrar senha" : "Ocultar senha",
      );
      const icon = button.querySelector("i");
      if (icon) icon.className = showing ? "ri-eye-line" : "ri-eye-off-line";
    });
  });

  modal.querySelectorAll(".access-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if (message) {
        message.textContent =
          "Tela pronta. A autenticação real será conectada ao Supabase na próxima etapa.";
      }
    });
  });

  modal.querySelectorAll("[data-forgot-password]").forEach((button) => {
    button.addEventListener("click", () => {
      if (message) {
        message.textContent =
          "A recuperação de senha será ativada junto com a autenticação real.";
      }
    });
  });

  modal.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
    trapFocus(dialog, event);
  });
}

/* ==============================================================
   09. COOKIES, CONSENTIMENTO E GOOGLE ANALYTICS
   ============================================================= */

function getCookieConsent() {
  try {
    const raw = localStorage.getItem(LEGALIZA_COOKIE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.version !== LEGALIZA_COOKIE_VERSION) return null;
    return parsed;
  } catch (error) {
    return null;
  }
}

function saveCookieConsent(analytics) {
  const consent = {
    version: LEGALIZA_COOKIE_VERSION,
    necessary: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(LEGALIZA_COOKIE_KEY, JSON.stringify(consent));
  applyCookieConsent(consent);
  return consent;
}

function removeAnalyticsCookies() {
  const cookieNames = document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0].trim())
    .filter(
      (name) =>
        name === "_ga" ||
        name === "_gid" ||
        name.startsWith("_ga_") ||
        name.startsWith("_gat"),
    );

  cookieNames.forEach((name) => {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${location.hostname}; SameSite=Lax`;
  });
}

function disableAnalytics() {
  ANALYTICS_MEASUREMENT_IDS.forEach((id) => {
    window[`ga-disable-${id}`] = true;
  });
  removeAnalyticsCookies();
}

function enableAnalytics() {
  ANALYTICS_MEASUREMENT_IDS.forEach((id) => {
    window[`ga-disable-${id}`] = false;
  });

  if (document.querySelector("script[data-legaliza-analytics]")) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      window.dataLayer.push(arguments);
    };

  window.gtag("js", new Date());
  ANALYTICS_MEASUREMENT_IDS.forEach((id) =>
    window.gtag("config", id, { anonymize_ip: true }),
  );

  const script = document.createElement("script");
  script.async = true;
  script.dataset.legalizaAnalytics = "true";
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_MEASUREMENT_IDS[0]}`;
  document.head.appendChild(script);
}

function applyCookieConsent(consent) {
  if (consent?.analytics) {
    enableAnalytics();
  } else {
    disableAnalytics();
  }
}

function buildCookieUi() {
  if (document.getElementById("cookie-banner")) return;

  const banner = createElementFromHtml(`
        <aside class="cookie-banner" id="cookie-banner" aria-label="Preferências de cookies" hidden>
            <div class="cookie-banner__content">
                <div>
                    <strong>Privacidade e cookies</strong>
                    <p>Usamos cookies necessários para o funcionamento do site e, somente com sua autorização, cookies de análise para entender o uso das páginas.</p>
                    <a href="./cookies.html">Saiba mais na Política de Cookies</a>
                </div>
                <div class="cookie-banner__actions">
                    <button class="cookie-btn cookie-btn--secondary" type="button" data-cookie-reject>Recusar opcionais</button>
                    <button class="cookie-btn cookie-btn--secondary" type="button" data-cookie-configure>Configurar</button>
                    <button class="cookie-btn cookie-btn--primary" type="button" data-cookie-accept>Aceitar todos</button>
                </div>
            </div>
        </aside>
    `);

  const preferences = createElementFromHtml(`
        <div class="cookie-modal" id="cookie-preferences-modal" aria-hidden="true">
            <div class="cookie-modal__backdrop" data-cookie-close></div>
            <section class="cookie-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="cookie-modal-title" tabindex="-1">
                <button class="cookie-modal__close" type="button" data-cookie-close aria-label="Fechar preferências de cookies">
                    <i class="ri-close-line" aria-hidden="true"></i>
                </button>
                <h2 id="cookie-modal-title">Preferências de Cookies</h2>
                <p>Você pode decidir se autoriza cookies opcionais. Cookies necessários permanecem ativos porque são essenciais para funções básicas e segurança.</p>

                <div class="cookie-option">
                    <div>
                        <strong>Cookies necessários</strong>
                        <p>Utilizados para preferências essenciais, segurança e funcionamento básico.</p>
                    </div>
                    <label class="cookie-switch" aria-label="Cookies necessários sempre ativos">
                        <input type="checkbox" checked disabled>
                        <span></span>
                    </label>
                </div>

                <div class="cookie-option">
                    <div>
                        <strong>Cookies de análise</strong>
                        <p>Permitem o uso do Google Analytics para medir audiência e melhorar o site.</p>
                    </div>
                    <label class="cookie-switch" aria-label="Permitir cookies de análise">
                        <input id="cookie-analytics-toggle" type="checkbox">
                        <span></span>
                    </label>
                </div>

                <div class="cookie-modal__actions">
                    <button class="cookie-btn cookie-btn--secondary" type="button" data-cookie-reject>Recusar opcionais</button>
                    <button class="cookie-btn cookie-btn--primary" type="button" data-cookie-save>Salvar preferências</button>
                </div>
                <p class="cookie-modal__legal">Veja detalhes em nossa <a href="./cookies.html">Política de Cookies</a> e <a href="./privacidade.html">Política de Privacidade</a>.</p>
            </section>
        </div>
    `);

  document.body.append(banner, preferences);
}

function initCookieConsent() {
  buildCookieUi();

  const banner = document.getElementById("cookie-banner");
  const modal = document.getElementById("cookie-preferences-modal");
  const dialog = modal?.querySelector(".cookie-modal__dialog");
  const analyticsToggle = document.getElementById("cookie-analytics-toggle");
  let lastFocusedElement = null;

  if (!banner || !modal || !dialog || !analyticsToggle) return;

  const consent = getCookieConsent();
  if (consent) {
    applyCookieConsent(consent);
  } else {
    disableAnalytics();
    banner.hidden = false;
  }

  const hideBanner = () => {
    banner.hidden = true;
  };

  const openPreferences = () => {
    lastFocusedElement = document.activeElement;
    const current = getCookieConsent();
    analyticsToggle.checked = Boolean(current?.analytics);
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    window.setTimeout(() => dialog.focus(), 0);
  };

  const closePreferences = () => {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lastFocusedElement?.focus?.();
  };

  const acceptAll = () => {
    saveCookieConsent(true);
    hideBanner();
    closePreferences();
  };

  const rejectOptional = () => {
    saveCookieConsent(false);
    hideBanner();
    closePreferences();
  };

  document
    .querySelectorAll("[data-cookie-accept]")
    .forEach((button) => button.addEventListener("click", acceptAll));
  document
    .querySelectorAll("[data-cookie-reject]")
    .forEach((button) => button.addEventListener("click", rejectOptional));
  document
    .querySelectorAll("[data-cookie-configure], [data-cookie-settings]")
    .forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        openPreferences();
      });
    });

  modal.querySelector("[data-cookie-save]")?.addEventListener("click", () => {
    saveCookieConsent(analyticsToggle.checked);
    hideBanner();
    closePreferences();
  });

  modal
    .querySelectorAll("[data-cookie-close]")
    .forEach((button) => button.addEventListener("click", closePreferences));

  modal.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePreferences();
    trapFocus(dialog, event);
  });
}

/* ==============================================================
   10. INICIALIZAÇÃO DA INTERFACE
   ============================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initRevealAnimations();
  initFaqAccordion();
  initFloatingWhatsappVisibility();
  initVerticalTimeline();
  initHorizontalTimeline();
  initLoginModal();
  initCookieConsent();
});

/* ==============================================================
   11. MENU LATERAL (SIDEBAR) DA PÁGINA DO CLIENTE
   ============================================================= */

document.addEventListener("DOMContentLoaded", function () {
  // Elementos do Menu Lateral (Sidebar)
  const sidebar = document.getElementById("sisreurb-sidebar");
  const overlay = document.getElementById("sidebar-overlay");
  const btnOpen = document.getElementById("sidebar-open-btn");
  const btnClose = document.getElementById("sidebar-close-btn");

  // Funções para Abrir e Fechar Sidebar
  function openSidebar() {
    sidebar.classList.add("active");
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    sidebar.classList.remove("active");
    overlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (btnOpen) btnOpen.addEventListener("click", openSidebar);
  if (btnClose) btnClose.addEventListener("click", closeSidebar);
  if (overlay) overlay.addEventListener("click", closeSidebar);

  // Troca de Views (Telas)
  const navButtons = document.querySelectorAll("[data-view-btn]");
  const views = document.querySelectorAll(".cliente-view");
  const sidebarNavItems = document.querySelectorAll(".sidebar-nav-item");

  function switchView(targetView) {
    views.forEach((v) => v.classList.remove("active"));

    const selectedView = document.getElementById("view-" + targetView);
    if (selectedView) {
      selectedView.classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (targetView === "meu-lote") {
      window.setTimeout(() => {
        renderizarMapaLote(-22.5516935, -44.125633);
      }, 60);
    }

    // Atualizar classe ativa na barra lateral
    sidebarNavItems.forEach((item) => {
      if (item.getAttribute("data-view-btn") === targetView) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Fechar menu no mobile após clicar
    closeSidebar();
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const viewTarget = this.getAttribute("data-view-btn");
      if (viewTarget) switchView(viewTarget);
    });
  });

  // Botões "Voltar ao Início"
  const btnVoltar = document.querySelectorAll("[data-voltar]");
  btnVoltar.forEach((btn) => {
    btn.addEventListener("click", function () {
      switchView("inicio");
    });
  });
});

/* ==============================================================
   12. MENU LATERAL DA PÁGINA DO GESTOR
   ============================================================= */
document.addEventListener("DOMContentLoaded", function () {
  const navItems = document.querySelectorAll(".gestor-nav-item");
  const views = document.querySelectorAll(".gestor-view");
  const viewTitle = document.getElementById("gestor-view-title");

  const titles = {
    avisos: "Mural de Avisos",
    dashboard: "Dashboard Executivo",
    clientes: "Gestão de Clientes",
    contratos: "Gestão de Contratos",
    perfil: "Configurações de Perfil",
  };

  navItems.forEach((item) => {
    item.addEventListener("click", function () {
      const target = this.getAttribute("data-view-btn");

      // Desativa botões e views anteriores
      navItems.forEach((i) => i.classList.remove("active"));
      views.forEach((v) => v.classList.remove("active"));

      // Ativa o botão e a view clicada
      this.classList.add("active");
      const selectedView = document.getElementById("view-" + target);
      if (selectedView) {
        selectedView.classList.add("active");
      }

      // Atualiza título do topo
      if (titles[target]) {
        viewTitle.textContent = titles[target];
      }
    });
  });
});

/* ==============================================================
   13. SOLICITAÇÃO DE ALTERAÇÃO DE CADASTRO (ÁREA DO CLIENTE)
   ============================================================== */
document.addEventListener("DOMContentLoaded", function () {
  const btnAbrir = document.getElementById("btn-abrir-solicitacao-cadastro");
  const btnCancelar = document.getElementById(
    "btn-cancelar-solicitacao-cadastro",
  );
  const form = document.getElementById("form-solicitacao-cadastro");
  const mensagem = document.getElementById("mensagem-solicitacao-cadastro");

  if (!btnAbrir || !btnCancelar || !form) return;

  btnAbrir.addEventListener("click", function () {
    form.hidden = false;
    btnAbrir.hidden = true;
    if (mensagem) mensagem.textContent = "";
    document.getElementById("campo-alteracao")?.focus();
  });

  btnCancelar.addEventListener("click", function () {
    form.hidden = true;
    btnAbrir.hidden = false;
    form.reset();
    if (mensagem) mensagem.textContent = "";
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    // Ponto preparado para enviar essa solicitação a uma tabela no Supabase futuramente
    if (mensagem) {
      mensagem.textContent =
        "Solicitação registrada. Nossa equipe analisará a alteração do seu cadastro.";
    }
    form.reset();
  });
});

let loteMapInstance = null;
let loteMapMarker = null;

function renderizarMapaLote(lat, lng) {
  const mapEl = document.getElementById("lote-mapa");
  const coordsEl = document.getElementById("lote-coords-texto");
  const rotaBtn = document.getElementById("lote-btn-rota");

  if (!mapEl || typeof L === "undefined") return;

  const latitude = Number(lat);
  const longitude = Number(lng);
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return;

  if (coordsEl) {
    coordsEl.textContent = `Latitude ${latitude.toFixed(7)} · Longitude ${longitude.toFixed(7)}`;
  }

  if (rotaBtn) {
    rotaBtn.href = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  }

  if (!loteMapInstance) {
    loteMapInstance = L.map("lote-mapa").setView([latitude, longitude], 17);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(loteMapInstance);

    loteMapMarker = L.marker([latitude, longitude]).addTo(loteMapInstance);
  } else {
    loteMapInstance.setView([latitude, longitude], 17);
    loteMapMarker.setLatLng([latitude, longitude]);
  }

  window.setTimeout(() => {
    loteMapInstance?.invalidateSize();
  }, 150);
}

/* ==============================================================
   14. MEU PROJETO — SELETOR DE CONTRATO, TIMELINE E MENSAGENS
   ============================================================== */
const DADOS_CONTRATOS_MOCK = {
  "REU-2026-001234": {
    etapas: [
      { titulo: "Cadastro", status: "done", detalhe: "Concluído (12/01)" },
      { titulo: "Documentação", status: "done", detalhe: "Concluído (28/01)" },
      { titulo: "Análise técnica", status: "atual", detalhe: "Em andamento" },
      { titulo: "Projeto", status: "futuro", detalhe: "Pendente" },
      { titulo: "Titulação", status: "futuro", detalhe: "Pendente" },
    ],
    mensagens: [
      {
        autor: "Equipe Técnica — Ana Paula",
        remetente: "equipe",
        data: "05/12/2026 14:20",
        texto:
          "Olá, Marcos! Recebemos seus documentos iniciais. Falta apenas anexar o comprovante de endereço atualizado na aba Envio de Documentos.",
      },
      {
        autor: "Você",
        remetente: "cliente",
        data: "05/12/2026 16:05",
        texto: "Combinado, vou digitalizar e enviar ainda hoje.",
      },
    ],
  },
  "REU-2026-001890": {
    etapas: [
      { titulo: "Cadastro", status: "done", detalhe: "Concluído (02/11)" },
      { titulo: "Documentação", status: "atual", detalhe: "Em andamento" },
      { titulo: "Análise técnica", status: "futuro", detalhe: "Pendente" },
      { titulo: "Projeto", status: "futuro", detalhe: "Pendente" },
      { titulo: "Titulação", status: "futuro", detalhe: "Pendente" },
    ],
    mensagens: [
      {
        autor: "Equipe Técnica — Carlos",
        remetente: "equipe",
        data: "04/12/2026 10:15",
        texto:
          "Bom dia! Iniciamos a conferência documental deste segundo lote. Assim que concluirmos, avisaremos por aqui.",
      },
    ],
  },
};

function renderizarTimelineContrato(etapas = []) {
  const container = document.getElementById("projeto-timeline-container");
  if (!container) return;

  container.innerHTML = etapas
    .map((etapa) => {
      const status = etapa.status || "futuro";
      const icone =
        status === "done" ? '<i class="ri-check-line"></i>' : "";

      return `
        <div class="sisreurb-timeline-step ${status}">
          <span class="sisreurb-timeline-circle">${icone}</span>
          <strong>${etapa.titulo}</strong>
          <small>${etapa.detalhe || ""}</small>
        </div>
      `;
    })
    .join("");
}

function renderizarMensagensContrato(mensagens = []) {
  const lista = document.getElementById("projeto-chat-lista");
  if (!lista) return;

  if (!mensagens.length) {
    lista.innerHTML =
      '<p class="projeto-msg-vazia">Nenhuma mensagem registrada para este contrato ainda.</p>';
    return;
  }

  lista.innerHTML = mensagens
    .map(
      (msg) => `
      <div class="projeto-msg-item ${msg.remetente === "cliente" ? "cliente" : "equipe"}">
        <div class="projeto-msg-meta">
          <span>${msg.autor}</span>
          <span>${msg.data}</span>
        </div>
        <div>${msg.texto}</div>
      </div>
    `,
    )
    .join("");

  lista.scrollTop = lista.scrollHeight;
}

function carregarDadosContrato(codigoContrato) {
  const badge = document.getElementById("projeto-contrato-ativo-badge");
  if (badge) badge.textContent = codigoContrato;

  // Ponto de integração com Supabase: substituir DADOS_CONTRATOS_MOCK pela query do contrato
  const dados = DADOS_CONTRATOS_MOCK[codigoContrato] || {
    etapas: [],
    mensagens: [],
  };

  renderizarTimelineContrato(dados.etapas);
  renderizarMensagensContrato(dados.mensagens);
}

document.addEventListener("DOMContentLoaded", function () {
  const seletor = document.getElementById("seletor-contrato-projeto");
  const chatForm = document.getElementById("projeto-chat-form");
  const chatInput = document.getElementById("projeto-chat-input");

  if (!seletor) return;

  carregarDadosContrato(seletor.value);

  seletor.addEventListener("change", function () {
    carregarDadosContrato(this.value);
  });

  if (chatForm && chatInput) {
    chatForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const texto = chatInput.value.trim();
      if (!texto) return;

      const contratoAtual = seletor.value;
      if (!DADOS_CONTRATOS_MOCK[contratoAtual]) {
        DADOS_CONTRATOS_MOCK[contratoAtual] = { etapas: [], mensagens: [] };
      }

      const agora = new Date();
      const dataFormatada = `${agora.toLocaleDateString("pt-BR")} ${agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;

      // Ponto de integração com Supabase: fazer INSERT na tabela de mensagens antes/junto com a renderização
      DADOS_CONTRATOS_MOCK[contratoAtual].mensagens.push({
        autor: "Você",
        remetente: "cliente",
        data: dataFormatada,
        texto,
      });

      renderizarMensagensContrato(DADOS_CONTRATOS_MOCK[contratoAtual].mensagens);
      chatInput.value = "";
    });
  }
});