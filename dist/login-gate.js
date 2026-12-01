(() => {
  const styles = document.createElement('style');
  styles.textContent = `#moa-login-cover{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:24px;background:rgba(18,20,37,.72);backdrop-filter:blur(7px)}#moa-login-card{width:min(100%,420px);padding:32px;border-radius:22px;background:#fff;box-shadow:0 24px 80px #1115;color:#202332;font-family:inherit}#moa-login-card h1{margin:0 0 8px;font-size:24px}#moa-login-card p{color:#74798c;line-height:1.6}#moa-login-card input{box-sizing:border-box;width:100%;height:48px;margin:10px 0 12px;padding:0 14px;border:1px solid #d8dbe5;border-radius:12px;font:inherit}#moa-login-card button{width:100%;height:48px;border:0;border-radius:12px;background:#6a56e8;color:#fff;font:inherit;font-weight:700;cursor:pointer}#moa-login-error{min-height:22px;color:#b42318;font-size:14px}#moa-session-error{color:#b42318;font-size:14px}`;
  document.head.append(styles);

  async function start() {
    let status;
    try {
      const response = await fetch('/api/session', { cache: 'no-store' });
      status = await response.json();
    } catch {
      status = { authenticated: false, error: '로그인 서버에 연결할 수 없어요.' };
    }
    if (status.authenticated) return;

    const cover = document.createElement('div');
    cover.id = 'moa-login-cover';
    const card = document.createElement('form');
    card.id = 'moa-login-card';
    card.innerHTML = `<h1>moa 관리자 로그인</h1><p>관리자 계정으로 로그인하면 30일 동안 로그인 상태가 유지됩니다.</p><label for="moa-admin-password">관리자 비밀번호</label><input id="moa-admin-password" type="password" autocomplete="current-password" required><div id="moa-login-error" role="status">${status.error || ''}</div><button type="submit">로그인</button>`;
    cover.append(card);
    document.body.append(cover);
    card.addEventListener('submit', async event => {
      event.preventDefault();
      const button = card.querySelector('button');
      const message = card.querySelector('#moa-login-error');
      button.disabled = true;
      message.textContent = '로그인 중…';
      try {
        const response = await fetch('/api/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: card.querySelector('input').value }) });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || '로그인하지 못했습니다.');
        location.reload();
      } catch (error) {
        message.textContent = error.message;
        button.disabled = false;
      }
    });
    card.querySelector('input').focus();
  }
  start();
})();
