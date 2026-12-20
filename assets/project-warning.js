(() => {
  const links = [...document.querySelectorAll('a[data-project-warning]')];
  if (!links.length) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'project-warning-dialog';
  dialog.setAttribute('aria-labelledby', 'project-warning-title');
  dialog.setAttribute('aria-describedby', 'project-warning-description');
  dialog.innerHTML = `
    <div class="project-warning-icon" aria-hidden="true">!</div>
    <h2 id="project-warning-title"></h2>
    <p id="project-warning-description"></p>
    <div class="project-warning-actions">
      <button type="button" class="project-warning-back" autofocus></button>
      <a class="project-warning-continue" rel="noopener noreferrer"></a>
    </div>`;
  document.body.append(dialog);
  const title = dialog.querySelector('h2');
  const description = dialog.querySelector('p');
  const back = dialog.querySelector('button');
  const proceed = dialog.querySelector('a');
  let activeLink;

  function setCopy() {
    if (!activeLink) return;
    const project = activeLink.dataset.projectWarning;
    const ja = document.documentElement.lang === 'ja' || document.documentElement.dataset.language === 'ja';
    title.textContent = ja ? project + ' — ご利用前に' : project + ' — before you continue';
    let message = ja
      ? 'このプロジェクトは旧バージョン、または未完成です。一部の機能が正常に動作しない、利用できない、または信頼性が低い場合があります。'
      : 'This project is outdated or still unfinished. Some features may be incomplete, unreliable or unavailable.';
    if (project === 'JARVIS') message += ja
      ? ' 一部の機能にはローカルのバックエンドが必要です。'
      : ' The hosted interface also requires a local backend.';
    if (project === 'StageCue IEM') message += ja
      ? ' 現在、公開されたライブ版はなく、開発リポジトリに移動します。'
      : ' There is no live deployment listed; continuing opens the development repository.';
    description.textContent = message;
    back.textContent = ja ? '戻る' : 'Go back';
    proceed.textContent = project === 'StageCue IEM'
      ? (ja ? 'リポジトリを開く ↗' : 'Open repository ↗')
      : (ja ? '続行 ↗' : 'Continue anyway ↗');
  }

  function openWarning(event) {
    event.preventDefault();
    if (dialog.open) return;
    activeLink = event.currentTarget;
    setCopy();
    proceed.href = activeLink.href;
    proceed.target = activeLink.target || '_self';
    dialog.showModal();
  }

  links.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', openWarning);
    link.addEventListener('auxclick', event => {
      if (event.button === 1) openWarning(event);
    });
  });
  back.addEventListener('click', () => dialog.close());
  proceed.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (!dialog.open) activeLink?.focus({preventScroll: true});
  });
  window.addEventListener('devfoundy-language-change', setCopy);
})();
