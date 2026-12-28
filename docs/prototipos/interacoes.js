/* Demonstração independente. Use dados fictícios. */
(() => {
  const drawer = document.getElementById("contact-drawer");
  if (drawer) {
    const key = "itschool:contatos-demo";
    const fields = [...drawer.querySelectorAll("input,select,textarea")];
    fields.forEach((field, index) => {
      field.id = "campo-" + index;
      const label = field.previousElementSibling;
      if (label?.matches("label")) label.htmlFor = field.id;
    });
    const [name, email] = fields;
    name.required = email.required = true;
    email.type = "email";
    const rows = document.querySelector("tbody");
    function show(person) {
      const row = rows.insertRow(0);
      row.className = "border-b border-outline-variant text-sm";
      for (const value of [
        "",
        person.name + " · " + person.email,
        person.company,
        person.status,
        person.course,
        person.owner,
        "Adicionado nesta sessão",
        "—",
      ]) {
        const cell = row.insertCell();
        cell.className = "p-3";
        cell.textContent = value || "—";
      }
      const remove = document.createElement("button");
      remove.textContent = "Remover";
      remove.onclick = () => {
        try {
          sessionStorage.setItem(
            key,
            JSON.stringify(saved.filter((item) => item !== person)),
          );
        } catch {
          return alert("Armazenamento da sessão indisponível.");
        }
        saved = saved.filter((item) => item !== person);
        row.remove();
      };
      row.insertCell().append(remove);
    }
    let saved = [];
    try {
      saved = JSON.parse(sessionStorage.getItem(key) || "[]");
    } catch {
      saved = [];
    }
    saved.forEach(show);
    document.getElementById("save-demo").onclick = () => {
      name.value = name.value.trim();
      if (!fields.every((field) => field.reportValidity())) return;
      const person = {
        name: name.value,
        email: email.value,
        company: fields[4].value,
        owner: fields[6].value,
        status: fields[7].value,
        course: fields[8].value,
      };
      try {
        sessionStorage.setItem(key, JSON.stringify([...saved, person]));
      } catch {
        return alert("Ative o armazenamento da sessão para testar o cadastro.");
      }
      saved.push(person);
      show(person);
      fields.forEach((field) => {
        if (field.tagName !== "SELECT") field.value = "";
      });
      document.getElementById("drawer-backdrop").click();
      rows.firstElementChild.scrollIntoView({ block: "nearest" });
    };
  }

  const details = document.getElementById("deal-drawer");
  if (details) {
    const original = [...details.childNodes];
    const featured = details.querySelector("h3").textContent.trim();
    document.querySelectorAll("main h4").forEach((heading) => {
      const card = heading.parentElement;
      card.role = "button";
      card.tabIndex = 0;
      card.onclick = () => {
        if (heading.textContent.trim() === featured)
          details.replaceChildren(...original);
        else {
          const close = document.createElement("button");
          close.className = "text-primary text-right mb-4";
          close.textContent = "Fechar";
          close.onclick = () => toggleDrawer(false);
          const title = document.createElement("h3");
          title.className = "font-bold text-lg mb-4";
          title.textContent = heading.textContent;
          const information = [...card.children]
            .filter((child) => child !== heading)
            .map((child) => child.cloneNode(true));
          details.replaceChildren(close, title, ...information);
        }
        toggleDrawer(true);
      };
      card.onkeydown = (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          card.click();
        }
      };
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") toggleDrawer(false);
    });
  }

  document.getElementById("exportReportBtn")?.addEventListener("click", () => {
    const csv = ['"Tarefa";"Concluída"'];
    for (const checkbox of document.querySelectorAll(
      '#taskListContainer input[type="checkbox"]',
    )) {
      const title = checkbox.parentElement.innerText
        .trim()
        .split("\n")[0]
        .replace(/^([=+@-])/, "'$1")
        .replaceAll('"', '""');
      csv.push('"' + title + '";"' + (checkbox.checked ? "Sim" : "Não") + '"');
    }
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv.join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "tarefas.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
