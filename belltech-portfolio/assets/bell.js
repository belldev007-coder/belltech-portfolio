(() => {
  "use strict";

  /* ---------------------------------------------------
     Ano atual no rodapé
  --------------------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------
     Header: sombra/fundo ao rolar a página
  --------------------------------------------------- */
  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    if (window.scrollY > 8) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------------------------------------------
     Menu mobile (hamburger)
  --------------------------------------------------- */
  const navToggle = document.getElementById("navToggle");
  const mobileNav = document.getElementById("mobileNav");

  const closeMobileNav = () => {
    closeProjects();
    mobileNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menu");
    document.body.style.overflow = "";
  };

  const openMobileNav = () => {
    mobileNav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Fechar menu");
    document.body.style.overflow = "hidden";
  };

  navToggle.addEventListener("click", () => {
    const isOpen = mobileNav.classList.contains("is-open");
    isOpen ? closeMobileNav() : openMobileNav();
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileNav);
  });

  window.addEventListener("keydown", (e) => {
    if (
      !e.defaultPrevented &&
      e.key === "Escape" &&
      mobileNav.classList.contains("is-open")
    ) {
      closeMobileNav();
      navToggle.focus();
    }
  });

  // Fecha o menu mobile se a tela for redimensionada para desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth > 720 && mobileNav.classList.contains("is-open")) {
      closeMobileNav();
    }
  });

  const branches = document.querySelectorAll(".branch");
  function showProjects(branch, open) {
    branch.querySelector("button").setAttribute("aria-expanded", String(open));
    branch.querySelector("ul").hidden = !open;
  }
  function closeProjects() {
    branches.forEach((branch) => showProjects(branch, false));
  }
  branches.forEach((branch) => {
    const button = branch.querySelector("button");
    const menu = branch.querySelector("ul");
    let hovered = false;
    const desktop = !!branch.closest(".main-nav");
    branch.addEventListener("pointerenter", (e) => {
      if (desktop && e.pointerType === "mouse" && menu.hidden) {
        hovered = true;
        showProjects(branch, true);
      }
    });
    branch.addEventListener("pointerleave", () => {
      hovered = false;
      if (!branch.contains(document.activeElement)) showProjects(branch, false);
    });
    button.addEventListener("click", () => {
      showProjects(branch, hovered || menu.hidden);
      hovered = false;
    });
    branch.addEventListener("focusout", (e) => {
      if (!branch.contains(e.relatedTarget)) showProjects(branch, false);
    });
    branch.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        e.preventDefault();
        showProjects(branch, false);
        button.focus();
      }
      if (e.key === "ArrowDown" && e.target === button) {
        e.preventDefault();
        showProjects(branch, true);
        menu.querySelector("a").focus();
      }
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".branch")) closeProjects();
  });
  window
    .matchMedia("(max-width:720px)")
    .addEventListener("change", closeProjects);

  const revealEls = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------------------------------------------
     Parallax discreto do visual do hero (apenas desktop / mouse)
  --------------------------------------------------- */
  const stage = document.querySelector(".hv-stage");
  const canHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;

  if (stage && canHover && !prefersReducedMotion) {
    const heroVisual = document.querySelector(".hero-visual");
    heroVisual.addEventListener("mousemove", (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      stage.style.transform = `rotateY(${x * 4}deg) rotateX(${y * -4}deg)`;
    });
    heroVisual.addEventListener("mouseleave", () => {
      stage.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  /* ---------------------------------------------------
     Formulário de contato
     Sem backend nesta versão: monta uma mensagem e abre o
     WhatsApp da BellDev com os dados preenchidos. Preparado
     para futura integração com um servidor/API.
  --------------------------------------------------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const fields = {
        name: form.elements.namedItem("name"),
        email: form.elements.namedItem("email"),
        whatsapp: form.elements.namedItem("whatsapp"),
        service: form.elements.namedItem("service"),
        message: form.elements.namedItem("message"),
      };
      const values = Object.fromEntries(
        Object.entries(fields).map(([key, field]) => [key, field.value.trim()]),
      );
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneDigits = values.whatsapp.replace(/\D/g, "");
      const errors = {
        name: values.name ? "" : "Informe seu nome.",
        email: !values.email
          ? "Informe seu e-mail."
          : emailPattern.test(values.email)
            ? ""
            : "Digite um e-mail válido.",
        whatsapp:
          values.whatsapp &&
          (phoneDigits.length < 10 || phoneDigits.length > 15)
            ? "Digite um WhatsApp válido com DDD ou deixe o campo em branco."
            : "",
        service: values.service ? "" : "Selecione o serviço desejado.",
        message: values.message ? "" : "Descreva brevemente o seu projeto.",
      };
      let firstInvalidField = null;

      Object.entries(fields).forEach(([key, field]) => {
        const errorElement = document.getElementById(`${key}Error`);
        const hasError = Boolean(errors[key]);
        field.setAttribute("aria-invalid", String(hasError));
        errorElement.textContent = errors[key];
        errorElement.hidden = !hasError;
        if (hasError && !firstInvalidField) firstInvalidField = field;
      });

      status.replaceChildren();
      status.classList.remove("ok", "error");

      if (form.elements.namedItem("website").value) {
        status.textContent = "Não foi possível processar este envio.";
        status.classList.add("is-visible", "error");
        return;
      }

      if (firstInvalidField) {
        status.textContent = "Revise os campos destacados antes de continuar.";
        status.classList.add("is-visible", "error");
        firstInvalidField.focus();
        return;
      }

      const body = encodeURIComponent(
        `Olá! Gostaria de conversar sobre o desenvolvimento de um projeto.\nNome: ${values.name}\nE-mail: ${values.email}${values.whatsapp ? `\nWhatsApp: ${values.whatsapp}` : ""}\nServiço desejado: ${values.service}\nDescrição do projeto: ${values.message}`,
      );
      const whatsappUrl = `https://wa.me/5561992166577?text=${body}`;
      const whatsappWindow = window.open(whatsappUrl, "_blank");

      if (whatsappWindow) {
        whatsappWindow.opener = null;
        status.textContent =
          "O WhatsApp foi aberto com sua solicitação preenchida. Revise os dados e toque em “Enviar” para encaminhá-la.";
        status.classList.add("is-visible", "ok");
      } else {
        status.append(
          document.createTextNode("O navegador bloqueou a nova janela. "),
          Object.assign(document.createElement("a"), {
            href: whatsappUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            textContent: "Abra o WhatsApp com sua mensagem",
          }),
        );
        status.classList.add("is-visible", "error");
      }
    });
  }
})();
