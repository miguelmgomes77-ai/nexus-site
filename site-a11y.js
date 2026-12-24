// P67: menu móvel fechado não pode continuar focável; demo/animação respeita
// quem pediu movimento reduzido. Não depende de pagina.js: observa o botão do menu.
(() => {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("menu");
  if (toggle && menu) {
    const sync = () => {
      const mobile = getComputedStyle(toggle).display !== "none";
      const closed = mobile && toggle.getAttribute("aria-expanded") !== "true";
      if (closed) {
        menu.setAttribute("inert", "");
        menu.setAttribute("aria-hidden", "true");
      } else {
        menu.removeAttribute("inert");
        menu.removeAttribute("aria-hidden");
      }
    };
    new MutationObserver(sync).observe(toggle, {
      attributes: true,
      attributeFilter: ["aria-expanded"],
    });
    addEventListener("resize", sync);
    sync();
  }
  // Contadores/demo em loop: com movimento reduzido, congela no estado final visível.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document
      .querySelectorAll(".reveal,.mini-chat,.ribbon")
      .forEach((el) => el.classList.add("in"));
  }
})();
// N191: erro cru do serviço de e-mail (inglês) nunca fica na tela.
(() => {
  const status = document.getElementById("status");
  if (!status) return;
  const traduz = () => {
    const t = status.textContent || "";
    if (/failed to fetch|networkerror|load failed/i.test(t))
      status.textContent = "Sem conexão. Confira a internet e tente de novo.";
    else if (/invalid email|unable to validate/i.test(t))
      status.textContent = "Confira o e-mail: ele parece incompleto.";
    else if (/rate limit|too many/i.test(t))
      status.textContent = "Muitas tentativas. Aguarde um pouco e tente de novo.";
    else if (/supabase|postgrest|jwt/i.test(t))
      status.textContent = "O cadastro falhou agora. Tente de novo mais tarde.";
  };
  new MutationObserver(traduz).observe(status, { childList: true, characterData: true, subtree: true });
})();
